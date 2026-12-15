import { $isCodeNode } from "@lexical/code";
import { $isLinkNode } from "@lexical/link";
import { $findMatchingParent } from "@lexical/utils";
import {
	$getNodeByKey,
	$getSelection,
	$isLineBreakNode,
	$isRangeSelection,
	$isTextNode,
	type LexicalEditor,
	type NodeKey,
	type TextNode,
} from "lexical";
import { $isDetailsSummarySelected } from "./details.js";

export interface SlashMatch {
	/** Key of the text node that contains the slash */
	nodeKey: NodeKey;
	/** Offset of the slash in the text node */
	offset: number;
	/** Text between the slash and the caret */
	query: string;
}

const SLASH_QUERY = /(?:^|\s)\/((?:[^\s/][^/]*)?)$/;

function $followsSpace(node: TextNode) {
	const previous = node.getPreviousSibling();
	return (
		previous === null ||
		$isLineBreakNode(previous) ||
		($isTextNode(previous) && /\s$/.test(previous.getTextContent()))
	);
}

/** Returns the slash and the text typed after it, or `null` when the caret does not follow a slash that starts a word. */
export function $getSlashMatch(): SlashMatch | null {
	const selection = $getSelection();

	if (!$isRangeSelection(selection) || !selection.isCollapsed()) {
		return null;
	}

	const { anchor } = selection;
	const node = anchor.getNode();

	if (!$isTextNode(node) || !node.isSimpleText() || node.hasFormat("code")) {
		return null;
	}

	const query = SLASH_QUERY.exec(
		node.getTextContent().slice(0, anchor.offset),
	)?.[1];

	if (query === undefined) {
		return null;
	}

	const offset = anchor.offset - query.length - 1;

	if (
		(offset === 0 && !$followsSpace(node)) ||
		$findMatchingParent(node, $isCodeNode) ||
		$findMatchingParent(node, $isLinkNode) ||
		$isDetailsSummarySelected()
	) {
		return null;
	}

	return { nodeKey: node.getKey(), offset, query };
}

/** Removes the slash and the text typed after it. */
export function $removeSlashMatch({ nodeKey, offset, query }: SlashMatch) {
	const node = $getNodeByKey(nodeKey);
	const selection = $getSelection();

	if ($isTextNode(node) && $isRangeSelection(selection)) {
		selection.setTextNodeRange(node, offset, node, offset + query.length + 1);
		selection.removeText();
	}
}

/** Returns the position of the slash on the screen. */
export function getSlashRect(
	editor: LexicalEditor,
	{ nodeKey, offset }: SlashMatch,
) {
	let element: Node | null = editor.getElementByKey(nodeKey);

	while (element && !(element instanceof Text)) {
		element = element.firstChild;
	}

	if (!element || element.length <= offset) {
		return null;
	}

	const range = document.createRange();
	range.setStart(element, offset);
	range.setEnd(element, offset + 1);
	return range.getBoundingClientRect();
}
