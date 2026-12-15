import {
	$findMatchingParent,
	$isAtEndOfNode,
	$isAtStartOfNode,
	$unwrapNode,
	mergeRegister,
} from "@lexical/utils";
import {
	$createParagraphNode,
	$getSelection,
	$isElementNode,
	$isRangeSelection,
	$isRootOrShadowRoot,
	COMMAND_PRIORITY_LOW,
	DELETE_CHARACTER_COMMAND,
	type ElementNode,
	INSERT_PARAGRAPH_COMMAND,
	KEY_ARROW_DOWN_COMMAND,
	KEY_ARROW_LEFT_COMMAND,
	KEY_ARROW_RIGHT_COMMAND,
	KEY_ARROW_UP_COMMAND,
	type LexicalEditor,
	type LexicalNode,
	type PointType,
	type RangeSelection,
} from "lexical";
import {
	$createDetailsContentNode,
	$createDetailsNode,
	$createDetailsSummaryNode,
	$isDetailsContentNode,
	$isDetailsNode,
	$isDetailsSummaryNode,
	DetailsContentNode,
	DetailsNode,
	DetailsSummaryNode,
} from "../nodes/DetailsNode.js";
import { $getNodeUnderRoot } from "./block.js";

function $getCollapsedSelection() {
	const selection = $getSelection();
	return $isRangeSelection(selection) && selection.isCollapsed()
		? selection
		: null;
}

function $getParts(details: DetailsNode) {
	const summary = details.getFirstChild();
	const content = details.getLastChild();

	return $isDetailsSummaryNode(summary) && $isDetailsContentNode(content)
		? { summary, content }
		: null;
}

function $hasInlineChildren(node: ElementNode) {
	return node
		.getChildren()
		.every((child) => !$isElementNode(child) || child.isInline());
}

function $getBlockUnderRoot(point: PointType): LexicalNode | null {
	const node = point.getNode();

	if ($isRootOrShadowRoot(node)) {
		return node.getChildAtIndex(point.offset) ?? node.getLastChild();
	}

	return $getNodeUnderRoot(node);
}

function $getSelectedBlocks(selection: RangeSelection) {
	const [start, end] = selection.isBackward()
		? [selection.focus, selection.anchor]
		: [selection.anchor, selection.focus];
	const first = $getBlockUnderRoot(start);
	const last = $getBlockUnderRoot(end);

	if (first === null) {
		return [];
	}

	if (last === null || !first.getParent()?.is(last.getParent())) {
		return [first];
	}

	const blocks: LexicalNode[] = [];

	for (
		let node: LexicalNode | null = first;
		node !== null;
		node = node.getNextSibling()
	) {
		blocks.push(node);

		if (node.is(last)) {
			break;
		}
	}

	return blocks;
}

/** Returns whether the selection covers any part of a details summary. */
export function $isDetailsSummarySelected() {
	return (
		$getSelection()
			?.getNodes()
			.some(
				(node) => $findMatchingParent(node, $isDetailsSummaryNode) !== null,
			) ?? false
	);
}

/** Wraps the blocks covered by the selection in a new open details block and moves the caret to its summary. */
export function $wrapSelectionInDetails(
	selection: RangeSelection,
): DetailsNode | null {
	const blocks = $getSelectedBlocks(selection);
	const [first] = blocks;

	if (first === undefined) {
		return null;
	}

	const details = $createDetailsNode(true);
	const summary = $createDetailsSummaryNode();
	const content = $createDetailsContentNode();

	first.insertBefore(details);
	details.append(summary, content);
	content.append(...blocks);
	summary.select();

	return details;
}

/** Replaces a details block with its summary text as a paragraph, dropped when empty, followed by its content blocks. */
export function $unwrapDetails(details: DetailsNode) {
	const selection = $getSelection();
	const summary = details.getFirstChild();
	const caretInEmptySummary =
		$isDetailsSummaryNode(summary) &&
		summary.isEmpty() &&
		$isRangeSelection(selection) &&
		selection.anchor.key === summary.getKey();
	const nodes: LexicalNode[] = [];

	for (const child of details.getChildren()) {
		if ($isDetailsSummaryNode(child)) {
			if (!child.isEmpty()) {
				const paragraph = $createParagraphNode();
				child.replace(paragraph, true);
				nodes.push(paragraph);
			}
		} else if ($isDetailsContentNode(child)) {
			nodes.push(...child.getChildren());
		} else {
			nodes.push(child);
		}
	}

	if (nodes.length === 0) {
		nodes.push($createParagraphNode());
	}

	for (const node of nodes) {
		details.insertBefore(node);
	}

	details.remove();

	if (caretInEmptySummary) {
		nodes[0]?.selectStart();
	}
}

function $normalizeDetails(details: DetailsNode) {
	const children = details.getChildren();
	const [first, second] = children;

	if (
		children.length === 2 &&
		$isDetailsContentNode(second) &&
		$isElementNode(first) &&
		!$isDetailsSummaryNode(first) &&
		!$isDetailsContentNode(first) &&
		!first.isInline() &&
		$hasInlineChildren(first)
	) {
		first.replace($createDetailsSummaryNode(), true);
		return;
	}

	if (
		children.length !== 2 ||
		!$isDetailsSummaryNode(first) ||
		!$isDetailsContentNode(second)
	) {
		$unwrapNode(details);
	}
}

function $normalizeSummary(summary: DetailsSummaryNode) {
	if (!$isDetailsNode(summary.getParent())) {
		summary.replace($createParagraphNode(), true);
	}
}

function $normalizeContent(content: DetailsContentNode) {
	if (!$isDetailsNode(content.getParent())) {
		$unwrapNode(content);
	} else if (content.isEmpty()) {
		content.append($createParagraphNode());
	}
}

function $getSelectionDetails() {
	const selection = $getCollapsedSelection();

	if (selection === null) {
		return null;
	}

	const details = $findMatchingParent(
		selection.anchor.getNode(),
		$isDetailsNode,
	);
	const parts = details && $getParts(details);

	return details && parts ? { selection, details, ...parts } : null;
}

function $escapeBefore() {
	const current = $getSelectionDetails();

	if (
		current !== null &&
		current.details.getPreviousSibling() === null &&
		$isAtStartOfNode(current.selection.anchor, current.summary)
	) {
		current.details.insertBefore($createParagraphNode());
	}

	return false;
}

function $escapeAfter() {
	const current = $getSelectionDetails();

	if (current === null || current.details.getNextSibling() !== null) {
		return false;
	}

	const { selection, details, summary, content } = current;

	if (
		$isAtEndOfNode(selection.anchor, content) ||
		(!details.getOpen() && $isAtEndOfNode(selection.anchor, summary))
	) {
		details.insertAfter($createParagraphNode());
	}

	return false;
}

function $deleteCharacter(isBackward: boolean) {
	const current = $getSelectionDetails();

	if (current === null) {
		return false;
	}

	const { selection, details, summary, content } = current;
	const anchor = selection.anchor;

	if (isBackward && $isAtStartOfNode(anchor, summary)) {
		$unwrapDetails(details);
		return true;
	}

	const first = content.getFirstChild();

	if (
		isBackward &&
		$isElementNode(first) &&
		$hasInlineChildren(first) &&
		$isAtStartOfNode(anchor, first)
	) {
		if (first.isEmpty() && content.getChildrenSize() > 1) {
			first.remove();
		}

		summary.selectEnd();
		return true;
	}

	if (!isBackward && $isAtEndOfNode(anchor, summary)) {
		return true;
	}

	return false;
}

function $insertParagraph() {
	const selection = $getSelection();

	if (!$isRangeSelection(selection)) {
		return false;
	}

	const summary = $findMatchingParent(
		selection.anchor.getNode(),
		$isDetailsSummaryNode,
	);
	const details = summary?.getParent();

	if (!summary || !$isDetailsNode(details)) {
		return false;
	}

	if (!selection.isCollapsed()) {
		selection.removeText();
	}

	summary.insertNewAfter(selection).selectStart();
	return true;
}

/** Registers the transforms and commands that keep details blocks valid, call it once per editor that has the details nodes. */
export function registerDetails(editor: LexicalEditor) {
	return mergeRegister(
		editor.registerNodeTransform(DetailsNode, $normalizeDetails),
		editor.registerNodeTransform(DetailsSummaryNode, $normalizeSummary),
		editor.registerNodeTransform(DetailsContentNode, $normalizeContent),
		editor.registerCommand(
			INSERT_PARAGRAPH_COMMAND,
			$insertParagraph,
			COMMAND_PRIORITY_LOW,
		),
		editor.registerCommand(
			DELETE_CHARACTER_COMMAND,
			$deleteCharacter,
			COMMAND_PRIORITY_LOW,
		),
		editor.registerCommand(
			KEY_ARROW_UP_COMMAND,
			$escapeBefore,
			COMMAND_PRIORITY_LOW,
		),
		editor.registerCommand(
			KEY_ARROW_LEFT_COMMAND,
			$escapeBefore,
			COMMAND_PRIORITY_LOW,
		),
		editor.registerCommand(
			KEY_ARROW_DOWN_COMMAND,
			$escapeAfter,
			COMMAND_PRIORITY_LOW,
		),
		editor.registerCommand(
			KEY_ARROW_RIGHT_COMMAND,
			$escapeAfter,
			COMMAND_PRIORITY_LOW,
		),
	);
}
