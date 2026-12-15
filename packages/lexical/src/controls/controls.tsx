import { $createCodeNode, CodeNode } from "@lexical/code";
import {
	getPeerDependencyFromEditor,
	HorizontalRuleNode,
	INSERT_HORIZONTAL_RULE_COMMAND,
} from "@lexical/extension";
import {
	$isAutoLinkNode,
	$toggleLink,
	TOGGLE_LINK_COMMAND,
} from "@lexical/link";
import {
	CheckListExtension,
	INSERT_CHECK_LIST_COMMAND,
	INSERT_ORDERED_LIST_COMMAND,
	INSERT_UNORDERED_LIST_COMMAND,
	ListNode,
	REMOVE_LIST_COMMAND,
} from "@lexical/list";
import {
	$createHeadingNode,
	$createQuoteNode,
	HeadingNode,
	type HeadingTagType,
	QuoteNode,
} from "@lexical/rich-text";
import { $patchStyleText, $setBlocksType } from "@lexical/selection";
import {
	$computeTableMapSkipCellCheck,
	$deleteTableColumnAtSelection,
	$deleteTableRowAtSelection,
	$insertTableColumnAtSelection,
	$insertTableRowAtSelection,
	$isTableCellNode,
	$isTableSelection,
	$mergeCells,
	$setTableColumnIsHeader,
	$setTableRowIsHeader,
	$unmergeCell,
	type TableCellHeaderState,
	TableCellHeaderStates,
	type TableMapType,
	type TableNode,
} from "@lexical/table";
import { $findMatchingParent } from "@lexical/utils";
import {
	$createParagraphNode,
	$getSelection,
	$isBlockElementNode,
	$isRangeSelection,
	$isTextNode,
	$setSelection,
	type BaseSelection,
	type ElementFormatType,
	type ElementNode,
	FORMAT_ELEMENT_COMMAND,
	FORMAT_TEXT_COMMAND,
	INDENT_CONTENT_COMMAND,
	type Klass,
	type LexicalCommand,
	type LexicalEditor,
	type LexicalNode,
	OUTDENT_CONTENT_COMMAND,
	type RangeSelection,
	REDO_COMMAND,
	UNDO_COMMAND,
} from "lexical";
import type {
	RichTextEditorBlockType,
	RichTextEditorState,
	RichTextEditorTextFormat,
} from "../hooks/useRichTextEditorState.js";
import {
	AlignCenterIcon,
	AlignJustifyIcon,
	AlignLeftIcon,
	AlignRightIcon,
	BlockquoteIcon,
	BoldIcon,
	BulletListIcon,
	CircleOffIcon,
	ClearFormattingIcon,
	CodeBlockIcon,
	CodeIcon,
	ColumnInsertLeftIcon,
	ColumnInsertRightIcon,
	ColumnRemoveIcon,
	H1Icon,
	H2Icon,
	H3Icon,
	H4Icon,
	H5Icon,
	H6Icon,
	HighlightIcon,
	HrIcon,
	IndentDecreaseIcon,
	IndentIncreaseIcon,
	ItalicIcon,
	OrderedListIcon,
	RedoIcon,
	RowInsertBottomIcon,
	RowInsertTopIcon,
	RowRemoveIcon,
	StrikethroughIcon,
	SubscriptIcon,
	SuperscriptIcon,
	TableHeaderColumnIcon,
	TableHeaderRowIcon,
	TableMergeCellsIcon,
	TableOffIcon,
	TableSplitCellIcon,
	TaskListIcon,
	UnderlineIcon,
	UndoIcon,
	UnlinkIcon,
} from "../icons.js";
import { $isDetailsSummarySelected } from "../utils/details.js";
import { $getSelectedTable, type SelectedTable } from "../utils/table.js";
import { type CreateControlOptions, createControl } from "./createControl.js";

type LabelAndIcon = Pick<CreateControlOptions, "label" | "icon">;

function $unlinkAutoLinks(selection: BaseSelection) {
	for (const node of selection.getNodes()) {
		const autoLink = $findMatchingParent(node, $isAutoLinkNode);

		if (autoLink && !autoLink.getIsUnlinked()) {
			autoLink.setIsUnlinked(true);
		}
	}
}

function $forEachRange(callback: (range: RangeSelection) => void) {
	const selection = $getSelection();

	if ($isRangeSelection(selection)) {
		callback(selection);
	} else if ($isTableSelection(selection)) {
		for (const cell of selection.getNodes().filter($isTableCellNode)) {
			const { key, offset, type } = cell.selectEnd().focus;
			const range = cell.selectStart();
			range.focus.set(key, offset, type);
			callback(range);
		}

		$setSelection(selection.clone());
	}
}

export function setBlocks(
	editor: LexicalEditor,
	createBlock: () => ElementNode,
) {
	editor.update(() => {
		$forEachRange((range) => $setBlocksType(range, createBlock));
	});
}

function blockControl(
	blockType: RichTextEditorBlockType,
	node: Klass<LexicalNode>,
	createBlock: () => ElementNode,
	options: LabelAndIcon,
) {
	return createControl({
		...options,
		isActive: (state) => state.blockType === blockType,
		isDisabled: (_, editor) => !editor.hasNodes([node]),
		operation: (editor, state) =>
			setBlocks(
				editor,
				state.blockType === blockType ? $createParagraphNode : createBlock,
			),
	});
}

function headingControl(tag: HeadingTagType, options: LabelAndIcon) {
	return blockControl(tag, HeadingNode, () => $createHeadingNode(tag), options);
}

function formatControl(
	format: RichTextEditorTextFormat,
	options: LabelAndIcon,
) {
	return createControl({
		...options,
		isActive: (state) => state.formats[format],
		operation: (editor) => editor.dispatchCommand(FORMAT_TEXT_COMMAND, format),
	});
}

function listControl(
	blockType: "bullet" | "number" | "check",
	command: LexicalCommand<void>,
	{
		isDisabled,
		...options
	}: LabelAndIcon & Pick<CreateControlOptions, "isDisabled">,
) {
	return createControl({
		...options,
		isDisabled: (state, editor) =>
			$isDetailsSummarySelected() ||
			(isDisabled?.(state, editor) ?? !editor.hasNodes([ListNode])),
		isActive: (state) => state.blockType === blockType,
		operation: (editor, state) =>
			editor.dispatchCommand(
				state.blockType === blockType ? REMOVE_LIST_COMMAND : command,
				undefined,
			),
	});
}

function alignControl(
	format: Extract<ElementFormatType, "left" | "center" | "right" | "justify">,
	options: LabelAndIcon,
) {
	return createControl({
		...options,
		isActive: (state) => state.elementFormat === format,
		operation: (editor) =>
			editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, format),
	});
}

const isNotTaskList = (state: RichTextEditorState) =>
	state.blockType !== "check";

export const BoldControl = formatControl("bold", {
	label: "boldControlLabel",
	icon: BoldIcon,
});

export const ItalicControl = formatControl("italic", {
	label: "italicControlLabel",
	icon: ItalicIcon,
});

export const UnderlineControl = formatControl("underline", {
	label: "underlineControlLabel",
	icon: UnderlineIcon,
});

export const StrikeThroughControl = formatControl("strikethrough", {
	label: "strikeControlLabel",
	icon: StrikethroughIcon,
});

export const CodeControl = formatControl("code", {
	label: "codeControlLabel",
	icon: CodeIcon,
});

export const HighlightControl = formatControl("highlight", {
	label: "highlightControlLabel",
	icon: HighlightIcon,
});

export const SubscriptControl = formatControl("subscript", {
	label: "subscriptControlLabel",
	icon: SubscriptIcon,
});

export const SuperscriptControl = formatControl("superscript", {
	label: "superscriptControlLabel",
	icon: SuperscriptIcon,
});

export const ClearFormattingControl = createControl({
	label: "clearFormattingControlLabel",
	icon: ClearFormattingIcon,
	operation: (editor) => {
		editor.update(() => {
			$forEachRange((selection) => {
				if (selection.isCollapsed()) {
					selection.setFormat(0);
					selection.setStyle("");
				} else {
					for (const node of selection.extract()) {
						if ($isTextNode(node)) {
							node.setFormat(0);
							node.setStyle("");
						}
					}

					$toggleLink(null);
					$unlinkAutoLinks(selection);
				}

				for (const node of selection.getNodes()) {
					$findMatchingParent(node, $isBlockElementNode)?.setFormat("");
				}

				$setBlocksType(selection, $createParagraphNode);
			});
		});
	},
});

export const H1Control = headingControl("h1", {
	label: "h1ControlLabel",
	icon: H1Icon,
});

export const H2Control = headingControl("h2", {
	label: "h2ControlLabel",
	icon: H2Icon,
});

export const H3Control = headingControl("h3", {
	label: "h3ControlLabel",
	icon: H3Icon,
});

export const H4Control = headingControl("h4", {
	label: "h4ControlLabel",
	icon: H4Icon,
});

export const H5Control = headingControl("h5", {
	label: "h5ControlLabel",
	icon: H5Icon,
});

export const H6Control = headingControl("h6", {
	label: "h6ControlLabel",
	icon: H6Icon,
});

export const BlockquoteControl = blockControl(
	"quote",
	QuoteNode,
	$createQuoteNode,
	{
		label: "blockquoteControlLabel",
		icon: BlockquoteIcon,
	},
);

export const CodeBlockControl = blockControl(
	"code",
	CodeNode,
	() => $createCodeNode(),
	{
		label: "codeBlockControlLabel",
		icon: CodeBlockIcon,
	},
);

export const BulletListControl = listControl(
	"bullet",
	INSERT_UNORDERED_LIST_COMMAND,
	{
		label: "bulletListControlLabel",
		icon: BulletListIcon,
	},
);

export const OrderedListControl = listControl(
	"number",
	INSERT_ORDERED_LIST_COMMAND,
	{
		label: "orderedListControlLabel",
		icon: OrderedListIcon,
	},
);

export const TaskListControl = listControl("check", INSERT_CHECK_LIST_COMMAND, {
	label: "tasksControlLabel",
	icon: TaskListIcon,
	isDisabled: (_, editor) =>
		!getPeerDependencyFromEditor<typeof CheckListExtension>(
			editor,
			CheckListExtension.name,
		),
});

export const TaskListSinkControl = createControl({
	label: "tasksSinkLabel",
	icon: IndentIncreaseIcon,
	isDisabled: isNotTaskList,
	operation: (editor) =>
		editor.dispatchCommand(INDENT_CONTENT_COMMAND, undefined),
});

export const TaskListLiftControl = createControl({
	label: "tasksLiftLabel",
	icon: IndentDecreaseIcon,
	isDisabled: isNotTaskList,
	operation: (editor) =>
		editor.dispatchCommand(OUTDENT_CONTENT_COMMAND, undefined),
});

export const UnlinkControl = createControl({
	label: "unlinkControlLabel",
	icon: UnlinkIcon,
	isDisabled: (state) => state.link === null,
	operation: (editor) => {
		editor.update(() => {
			const selection = $getSelection();

			if (selection) {
				$unlinkAutoLinks(selection);
			}

			editor.dispatchCommand(TOGGLE_LINK_COMMAND, null);
		});
	},
});

export const HrControl = createControl({
	label: "hrControlLabel",
	icon: HrIcon,
	isDisabled: (_, editor) =>
		!editor.hasNodes([HorizontalRuleNode]) || $isDetailsSummarySelected(),
	operation: (editor) =>
		editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined),
});

export const AlignLeftControl = alignControl("left", {
	label: "alignLeftControlLabel",
	icon: AlignLeftIcon,
});

export const AlignCenterControl = alignControl("center", {
	label: "alignCenterControlLabel",
	icon: AlignCenterIcon,
});

export const AlignRightControl = alignControl("right", {
	label: "alignRightControlLabel",
	icon: AlignRightIcon,
});

export const AlignJustifyControl = alignControl("justify", {
	label: "alignJustifyControlLabel",
	icon: AlignJustifyIcon,
});

export function setTextColor(editor: LexicalEditor, color: string | null) {
	editor.update(() => {
		$forEachRange((range) => $patchStyleText(range, { color }));
	});
}

export const UnsetColorControl = createControl({
	label: "unsetColorControlLabel",
	icon: CircleOffIcon,
	operation: (editor) => setTextColor(editor, null),
});

export const UndoControl = createControl({
	label: "undoControlLabel",
	icon: UndoIcon,
	isDisabled: (state) => !state.canUndo,
	operation: (editor) => editor.dispatchCommand(UNDO_COMMAND, undefined),
});

export const RedoControl = createControl({
	label: "redoControlLabel",
	icon: RedoIcon,
	isDisabled: (state) => !state.canRedo,
	operation: (editor) => editor.dispatchCommand(REDO_COMMAND, undefined),
});

function tableControl(
	options: Pick<CreateControlOptions, "label" | "icon" | "isDisabled">,
	$operation: (selected: SelectedTable) => void,
) {
	return createControl({
		isDisabled: (state) => !state.inTable,
		...options,
		operation: (editor) => {
			editor.update(() => {
				const selected = $getSelectedTable();

				if (selected) {
					$operation(selected);
				}
			});
		},
	});
}

function $removeTable(table: TableNode) {
	if (table.getNextSibling()) {
		table.selectNext();
	} else if (table.getPreviousSibling()) {
		table.selectPrevious();
	} else {
		table.insertAfter($createParagraphNode()).selectStart();
	}

	table.remove();
}

function isHeaderLine(
	line: TableMapType[number],
	headerState: TableCellHeaderState,
) {
	return line.every((value) => value.cell.hasHeaderState(headerState));
}

export const TableDeleteControl = tableControl(
	{ label: "tableDeleteControlLabel", icon: TableOffIcon },
	({ table }) => $removeTable(table),
);

export const TableColumnBeforeControl = tableControl(
	{ label: "tableColumnBeforeControlLabel", icon: ColumnInsertLeftIcon },
	() => $insertTableColumnAtSelection(false),
);

export const TableColumnAfterControl = tableControl(
	{ label: "tableColumnAfterControlLabel", icon: ColumnInsertRightIcon },
	() => $insertTableColumnAtSelection(true),
);

export const TableColumnDeleteControl = tableControl(
	{ label: "tableColumnDeleteControlLabel", icon: ColumnRemoveIcon },
	() => $deleteTableColumnAtSelection(),
);

export const TableRowBeforeControl = tableControl(
	{ label: "tableRowBeforeControlLabel", icon: RowInsertTopIcon },
	() => $insertTableRowAtSelection(false),
);

export const TableRowAfterControl = tableControl(
	{ label: "tableRowAfterControlLabel", icon: RowInsertBottomIcon },
	() => $insertTableRowAtSelection(true),
);

export const TableRowDeleteControl = tableControl(
	{ label: "tableRowDeleteControlLabel", icon: RowRemoveIcon },
	() => $deleteTableRowAtSelection(),
);

export const TableToggleHeaderRowControl = tableControl(
	{ label: "tableToggleHeaderRowControlLabel", icon: TableHeaderRowIcon },
	({ table }) => {
		const [[firstRow = []]] = $computeTableMapSkipCellCheck(table, null, null);
		$setTableRowIsHeader(
			table,
			0,
			!isHeaderLine(firstRow, TableCellHeaderStates.ROW),
		);
	},
);

export const TableToggleHeaderColumnControl = tableControl(
	{ label: "tableToggleHeaderColumnControlLabel", icon: TableHeaderColumnIcon },
	({ table }) => {
		const [map] = $computeTableMapSkipCellCheck(table, null, null);
		const firstColumn = map.flatMap((row) => row.slice(0, 1));
		$setTableColumnIsHeader(
			table,
			0,
			!isHeaderLine(firstColumn, TableCellHeaderStates.COLUMN),
		);
	},
);

export const TableMergeCellsControl = tableControl(
	{
		label: "tableMergeCellsControlLabel",
		icon: TableMergeCellsIcon,
		isDisabled: (state) => !state.canMergeCells,
	},
	({ cells }) => {
		if (cells.length > 1) {
			$mergeCells(cells)?.selectEnd();
		}
	},
);

export const TableSplitCellControl = tableControl(
	{
		label: "tableSplitCellControlLabel",
		icon: TableSplitCellIcon,
		isDisabled: (state) => !state.canSplitCell,
	},
	() => $unmergeCell(),
);
