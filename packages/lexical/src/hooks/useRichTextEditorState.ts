import { getPeerDependencyFromEditor } from "@lexical/extension";
import { HistoryExtension } from "@lexical/history";
import { $isAutoLinkNode, $isLinkNode, type LinkNode } from "@lexical/link";
import { $isListNode, ListNode } from "@lexical/list";
import { $isHeadingNode } from "@lexical/rich-text";
import { $getSelectionStyleValueForProperty } from "@lexical/selection";
import { $isTableSelection } from "@lexical/table";
import {
	$findMatchingParent,
	$getNearestNodeOfType,
	mergeRegister,
} from "@lexical/utils";
import { shallowEqual } from "@mantine/hooks";
import {
	$getSelection,
	$isBlockElementNode,
	$isRangeSelection,
	$isRootOrShadowRoot,
	type BaseSelection,
	CAN_REDO_COMMAND,
	CAN_UNDO_COMMAND,
	COMMAND_PRIORITY_CRITICAL,
	type ElementFormatType,
	type LexicalEditor,
	type LexicalNode,
	type TextFormatType,
} from "lexical";
import { useEffect, useMemo, useState } from "react";
import { $isDetailsNode } from "../nodes/DetailsNode.js";
import { $getNodeUnderRoot } from "../utils/block.js";
import { $getSelectedTable } from "../utils/table.js";

export type RichTextEditorBlockType =
	| "paragraph"
	| "h1"
	| "h2"
	| "h3"
	| "h4"
	| "h5"
	| "h6"
	| "quote"
	| "code"
	| "bullet"
	| "number"
	| "check";

export type RichTextEditorTextFormat = Extract<
	TextFormatType,
	| "bold"
	| "italic"
	| "underline"
	| "strikethrough"
	| "code"
	| "highlight"
	| "subscript"
	| "superscript"
>;

interface SelectionState {
	/** Text formats applied to the whole selection */
	formats: Record<RichTextEditorTextFormat, boolean>;
	/** Type of the block that contains the selection anchor, the node type for blocks without a list type or heading tag */
	blockType: RichTextEditorBlockType | (string & {});
	/** Alignment of the block that contains the selection anchor */
	elementFormat: ElementFormatType;
	/** URL and target of the link at the selection anchor, `null` when the selection is not in a link */
	link: { url: string; target: string | null } | null;
	/** CSS `color` shared by the whole selection, empty string when there is none or it is mixed */
	color: string;
	/** Determines whether the selection is inside a single table */
	inTable: boolean;
	/** Determines whether the selection covers more than one table cell, so the cells can be merged */
	canMergeCells: boolean;
	/** Determines whether the selection is in a single cell that spans more than one row or column */
	canSplitCell: boolean;
	/** Determines whether the selection anchor is inside a details block */
	inDetails: boolean;
}

export interface RichTextEditorState extends SelectionState {
	canUndo: boolean;
	canRedo: boolean;
	isEditable: boolean;
}

const TEXT_FORMATS: RichTextEditorTextFormat[] = [
	"bold",
	"italic",
	"underline",
	"strikethrough",
	"code",
	"highlight",
	"subscript",
	"superscript",
];

function createFormats(
	hasFormat: (format: RichTextEditorTextFormat) => boolean,
) {
	return Object.fromEntries(
		TEXT_FORMATS.map((format) => [format, hasFormat(format)]),
	) as Record<RichTextEditorTextFormat, boolean>;
}

const EMPTY_SELECTION_STATE: SelectionState = {
	formats: createFormats(() => false),
	blockType: "paragraph",
	elementFormat: "",
	link: null,
	color: "",
	inTable: false,
	canMergeCells: false,
	canSplitCell: false,
	inDetails: false,
};

function $isActiveLinkNode(
	node: LexicalNode | null | undefined,
): node is LinkNode {
	return $isLinkNode(node) && !($isAutoLinkNode(node) && node.getIsUnlinked());
}

function $readTableState(
	selection: BaseSelection,
): Pick<SelectionState, "inTable" | "canMergeCells" | "canSplitCell"> {
	const selected = $getSelectedTable(selection);
	const cell = selected?.cells.length === 1 ? selected.cells[0] : undefined;

	return {
		inTable: selected !== null,
		canMergeCells: selected !== null && selected.cells.length > 1,
		canSplitCell:
			cell !== undefined && (cell.getColSpan() > 1 || cell.getRowSpan() > 1),
	};
}

function $isInDetails(selection: BaseSelection) {
	const [anchor] = selection.getStartEndPoints() ?? [];
	return (
		anchor !== undefined &&
		$findMatchingParent(anchor.getNode(), $isDetailsNode) !== null
	);
}

function $readSelectionState(): SelectionState {
	const selection = $getSelection();

	if ($isTableSelection(selection)) {
		return {
			...EMPTY_SELECTION_STATE,
			...$readTableState(selection),
			inDetails: $isInDetails(selection),
		};
	}

	if (!$isRangeSelection(selection)) {
		return EMPTY_SELECTION_STATE;
	}

	const anchorNode = selection.anchor.getNode();

	const topLevelNode = $isRootOrShadowRoot(anchorNode)
		? null
		: $getNodeUnderRoot(anchorNode);

	let blockType: SelectionState["blockType"] =
		topLevelNode?.getType() ?? "paragraph";

	if ($isListNode(topLevelNode)) {
		const list = $getNearestNodeOfType(anchorNode, ListNode) ?? topLevelNode;
		blockType = list.getListType();
	} else if ($isHeadingNode(topLevelNode)) {
		blockType = topLevelNode.getTag();
	}

	const linkNode = $findMatchingParent(anchorNode, $isActiveLinkNode);

	return {
		formats: createFormats((format) => selection.hasFormat(format)),
		blockType,
		elementFormat:
			$findMatchingParent(anchorNode, $isBlockElementNode)?.getFormatType() ??
			"",
		link: linkNode
			? { url: linkNode.getURL(), target: linkNode.getTarget() }
			: null,
		color: $getSelectionStyleValueForProperty(selection, "color", ""),
		...$readTableState(selection),
		inDetails: $isInDetails(selection),
	};
}

function isSameSelectionState(a: SelectionState, b: SelectionState) {
	return (Object.keys(a) as (keyof SelectionState)[]).every((key) =>
		shallowEqual(a[key], b[key]),
	);
}

function getHistory(editor: LexicalEditor) {
	return getPeerDependencyFromEditor<typeof HistoryExtension>(
		editor,
		HistoryExtension.name,
	)?.output;
}

export function useRichTextEditorState(
	editor: LexicalEditor,
): RichTextEditorState {
	const [selection, setSelection] = useState(EMPTY_SELECTION_STATE);
	// Lexical only dispatches the history commands on change, and the editor can have a history from before this mount.
	const [canUndo, setCanUndo] = useState(
		() => getHistory(editor)?.canUndo.peek() ?? false,
	);
	const [canRedo, setCanRedo] = useState(
		() => getHistory(editor)?.canRedo.peek() ?? false,
	);
	const [isEditable, setIsEditable] = useState(() => editor.isEditable());

	useEffect(() => {
		const apply = (next: SelectionState) => {
			setSelection((current) =>
				isSameSelectionState(next, current) ? current : next,
			);
		};

		apply(editor.getEditorState().read($readSelectionState));

		return mergeRegister(
			editor.registerUpdateListener(({ editorState }) => {
				apply(editorState.read($readSelectionState));
			}),
			editor.registerCommand(
				CAN_UNDO_COMMAND,
				(payload) => {
					setCanUndo(payload);
					return false;
				},
				COMMAND_PRIORITY_CRITICAL,
			),
			editor.registerCommand(
				CAN_REDO_COMMAND,
				(payload) => {
					setCanRedo(payload);
					return false;
				},
				COMMAND_PRIORITY_CRITICAL,
			),
			editor.registerEditableListener(setIsEditable),
		);
	}, [editor]);

	return useMemo(
		() => ({ ...selection, canUndo, canRedo, isEditable }),
		[selection, canUndo, canRedo, isEditable],
	);
}
