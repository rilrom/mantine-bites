import { $createCodeNode, CodeNode } from "@lexical/code";
import {
	$isHorizontalRuleNode,
	getPeerDependencyFromEditor,
	HorizontalRuleNode,
	INSERT_HORIZONTAL_RULE_COMMAND,
} from "@lexical/extension";
import {
	CheckListExtension,
	INSERT_CHECK_LIST_COMMAND,
	INSERT_ORDERED_LIST_COMMAND,
	INSERT_UNORDERED_LIST_COMMAND,
	ListNode,
} from "@lexical/list";
import {
	$createHeadingNode,
	$createQuoteNode,
	HeadingNode,
	type HeadingTagType,
	QuoteNode,
} from "@lexical/rich-text";
import { $isTableNode, INSERT_TABLE_COMMAND, TableNode } from "@lexical/table";
import {
	$createParagraphNode,
	$getSelection,
	$isElementNode,
	$isRangeSelection,
	type LexicalEditor,
} from "lexical";
import { setBlocks } from "./controls/controls.js";
import type { CreateControlOptions } from "./controls/createControl.js";
import { ImageExtension } from "./extensions/ImageExtension.js";
import {
	BlockquoteIcon,
	BulletListIcon,
	CodeBlockIcon,
	DetailsIcon,
	H1Icon,
	H2Icon,
	H3Icon,
	HrIcon,
	OrderedListIcon,
	PhotoIcon,
	type RichTextEditorIcon,
	TablePlusIcon,
	TaskListIcon,
	TextIcon,
} from "./icons.js";
import { DetailsNode } from "./nodes/DetailsNode.js";
import { $getNodeUnderRoot } from "./utils/block.js";
import { $wrapSelectionInDetails } from "./utils/details.js";
import { UPLOAD_IMAGES_COMMAND } from "./utils/image.js";

export interface RichTextEditorSlashCommand
	extends Pick<CreateControlOptions, "label"> {
	/** Unique identifier of the command */
	id: string;
	/** Icon displayed next to the label */
	icon?: RichTextEditorIcon;
	/** Additional words that find the command, matched from their start */
	keywords?: string[];
	/** Returns whether the command is left out of the menu, called in an editor read so it can use `$` functions */
	isDisabled?: CreateControlOptions["isDisabled"];
	/** Called in an editor update when the command is selected, after the slash and the query are removed */
	operation: CreateControlOptions["operation"];
}

function headingCommand(
	tag: HeadingTagType,
	label: RichTextEditorSlashCommand["label"],
	icon: RichTextEditorIcon,
): RichTextEditorSlashCommand {
	return {
		id: tag,
		label,
		icon,
		keywords: [tag, "title"],
		isDisabled: (_, editor) => !editor.hasNodes([HeadingNode]),
		operation: (editor) => setBlocks(editor, () => $createHeadingNode(tag)),
	};
}

/** Lexical inserts horizontal rules and tables after the current block, which would leave the line of the slash empty above them. */
function $insertInsteadOfEmptyLine(insert: () => void) {
	const selection = $getSelection();
	const block = $isRangeSelection(selection)
		? $getNodeUnderRoot(selection.anchor.getNode())
		: null;

	insert();

	const next = block?.getNextSibling();

	if (
		$isElementNode(block) &&
		block.isEmpty() &&
		($isHorizontalRuleNode(next) || $isTableNode(next))
	) {
		block.remove();
	}
}

function pickImages(editor: LexicalEditor) {
	const input = document.createElement("input");
	input.type = "file";
	input.accept = "image/*";
	input.hidden = true;
	input.addEventListener("cancel", () => input.remove());
	input.addEventListener("change", () => {
		input.remove();
		editor.dispatchCommand(
			UPLOAD_IMAGES_COMMAND,
			Array.from(input.files ?? []),
		);
	});
	// Safari can garbage collect a detached input while the picker is open, see https://bugs.webkit.org/show_bug.cgi?id=201289.
	document.body.append(input);
	input.click();
}

/** Commands displayed by `RichTextEditor.SlashMenu` by default */
export const DEFAULT_SLASH_COMMANDS: RichTextEditorSlashCommand[] = [
	{
		id: "paragraph",
		label: "slashMenuParagraphLabel",
		icon: TextIcon,
		keywords: ["paragraph", "plain"],
		operation: (editor) => setBlocks(editor, $createParagraphNode),
	},
	headingCommand("h1", "h1ControlLabel", H1Icon),
	headingCommand("h2", "h2ControlLabel", H2Icon),
	headingCommand("h3", "h3ControlLabel", H3Icon),
	{
		id: "bulletList",
		label: "bulletListControlLabel",
		icon: BulletListIcon,
		keywords: ["unordered", "ul"],
		isDisabled: (_, editor) => !editor.hasNodes([ListNode]),
		operation: (editor) =>
			editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined),
	},
	{
		id: "orderedList",
		label: "orderedListControlLabel",
		icon: OrderedListIcon,
		keywords: ["numbered", "ol"],
		isDisabled: (_, editor) => !editor.hasNodes([ListNode]),
		operation: (editor) =>
			editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined),
	},
	{
		id: "taskList",
		label: "tasksControlLabel",
		icon: TaskListIcon,
		keywords: ["todo", "checklist", "checkbox"],
		isDisabled: (_, editor) =>
			!getPeerDependencyFromEditor<typeof CheckListExtension>(
				editor,
				CheckListExtension.name,
			),
		operation: (editor) =>
			editor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined),
	},
	{
		id: "blockquote",
		label: "blockquoteControlLabel",
		icon: BlockquoteIcon,
		keywords: ["quote", "citation"],
		isDisabled: (_, editor) => !editor.hasNodes([QuoteNode]),
		operation: (editor) => setBlocks(editor, $createQuoteNode),
	},
	{
		id: "codeBlock",
		label: "codeBlockControlLabel",
		icon: CodeBlockIcon,
		keywords: ["snippet", "pre"],
		isDisabled: (_, editor) => !editor.hasNodes([CodeNode]),
		operation: (editor) => setBlocks(editor, () => $createCodeNode()),
	},
	{
		id: "horizontalRule",
		label: "hrControlLabel",
		icon: HrIcon,
		keywords: ["hr", "rule", "divider", "separator"],
		isDisabled: (_, editor) => !editor.hasNodes([HorizontalRuleNode]),
		operation: (editor) =>
			$insertInsteadOfEmptyLine(() =>
				editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined),
			),
	},
	{
		id: "table",
		label: "tableInsertControlLabel",
		icon: TablePlusIcon,
		keywords: ["grid"],
		isDisabled: (state, editor) =>
			state.inTable || !editor.hasNodes([TableNode]),
		operation: (editor) =>
			$insertInsteadOfEmptyLine(() =>
				editor.dispatchCommand(INSERT_TABLE_COMMAND, {
					columns: "3",
					rows: "3",
					includeHeaders: { rows: true, columns: false },
				}),
			),
	},
	{
		id: "details",
		label: "slashMenuDetailsLabel",
		icon: DetailsIcon,
		keywords: ["details", "toggle", "accordion"],
		isDisabled: (state, editor) =>
			state.inDetails || !editor.hasNodes([DetailsNode]),
		operation: () => {
			const selection = $getSelection();

			if ($isRangeSelection(selection)) {
				$wrapSelectionInDetails(selection);
			}
		},
	},
	{
		id: "image",
		label: "imageUploadControlLabel",
		icon: PhotoIcon,
		keywords: ["photo", "picture"],
		isDisabled: (_, editor) =>
			!getPeerDependencyFromEditor<typeof ImageExtension>(
				editor,
				ImageExtension.name,
			)?.config.onImageUpload,
		operation: pickImages,
	},
];
