export interface RichTextEditorLabels {
	boldControlLabel: string;
	italicControlLabel: string;
	underlineControlLabel: string;
	strikeControlLabel: string;
	clearFormattingControlLabel: string;
	linkControlLabel: string;
	unlinkControlLabel: string;
	bulletListControlLabel: string;
	orderedListControlLabel: string;
	h1ControlLabel: string;
	h2ControlLabel: string;
	h3ControlLabel: string;
	h4ControlLabel: string;
	h5ControlLabel: string;
	h6ControlLabel: string;
	blockquoteControlLabel: string;
	alignLeftControlLabel: string;
	alignCenterControlLabel: string;
	alignRightControlLabel: string;
	alignJustifyControlLabel: string;
	codeControlLabel: string;
	codeBlockControlLabel: string;
	subscriptControlLabel: string;
	superscriptControlLabel: string;
	colorPickerControlLabel: string;
	unsetColorControlLabel: string;
	highlightControlLabel: string;
	hrControlLabel: string;
	undoControlLabel: string;
	redoControlLabel: string;
	tasksControlLabel: string;
	tasksSinkLabel: string;
	tasksLiftLabel: string;
	colorControlLabel: (color: string) => string;
	sourceCodeControlLabel: string;
	sourceCodeInputLabel: string;
	imageUploadControlLabel: string;
	detailsControlLabel: string;
	invisibleCharactersControlLabel: string;

	tableInsertControlLabel: string;
	tableInsertLabel: (columns: number, rows: number) => string;
	tableDeleteControlLabel: string;
	tableColumnBeforeControlLabel: string;
	tableColumnAfterControlLabel: string;
	tableColumnDeleteControlLabel: string;
	tableRowBeforeControlLabel: string;
	tableRowAfterControlLabel: string;
	tableRowDeleteControlLabel: string;
	tableToggleHeaderRowControlLabel: string;
	tableToggleHeaderColumnControlLabel: string;
	tableMergeCellsControlLabel: string;
	tableSplitCellControlLabel: string;

	linkEditorInputLabel: string;
	linkEditorInputPlaceholder: string;
	linkEditorExternalLink: string;
	linkEditorInternalLink: string;
	linkEditorSave: string;

	colorPickerCancel: string;
	colorPickerClear: string;
	colorPickerColorPicker: string;
	colorPickerPalette: string;
	colorPickerSave: string;
	colorPickerColorLabel: (color: string) => string;

	slashMenuLabel: string;
	slashMenuParagraphLabel: string;
	slashMenuDetailsLabel: string;
}

export const DEFAULT_LABELS: RichTextEditorLabels = {
	boldControlLabel: "Bold",
	italicControlLabel: "Italic",
	underlineControlLabel: "Underline",
	strikeControlLabel: "Strikethrough",
	clearFormattingControlLabel: "Clear formatting",
	linkControlLabel: "Link",
	unlinkControlLabel: "Remove link",
	bulletListControlLabel: "Bullet list",
	orderedListControlLabel: "Ordered list",
	h1ControlLabel: "Heading 1",
	h2ControlLabel: "Heading 2",
	h3ControlLabel: "Heading 3",
	h4ControlLabel: "Heading 4",
	h5ControlLabel: "Heading 5",
	h6ControlLabel: "Heading 6",
	blockquoteControlLabel: "Blockquote",
	alignLeftControlLabel: "Align text: left",
	alignCenterControlLabel: "Align text: center",
	alignRightControlLabel: "Align text: right",
	alignJustifyControlLabel: "Align text: justify",
	codeControlLabel: "Code",
	codeBlockControlLabel: "Code block",
	subscriptControlLabel: "Subscript",
	superscriptControlLabel: "Superscript",
	colorPickerControlLabel: "Text color",
	unsetColorControlLabel: "Unset color",
	highlightControlLabel: "Highlight text",
	hrControlLabel: "Horizontal line",
	undoControlLabel: "Undo",
	redoControlLabel: "Redo",
	tasksControlLabel: "Task list",
	tasksSinkLabel: "Indent task",
	tasksLiftLabel: "Outdent task",
	colorControlLabel: (color) => `Set text color ${color}`,
	sourceCodeControlLabel: "Switch between text/source code",
	sourceCodeInputLabel: "HTML source code",
	imageUploadControlLabel: "Upload image",
	detailsControlLabel: "Toggle collapsible section",
	invisibleCharactersControlLabel: "Toggle invisible characters",

	tableInsertControlLabel: "Insert table",
	tableInsertLabel: (columns, rows) => `Insert ${columns} × ${rows} table`,
	tableDeleteControlLabel: "Delete table",
	tableColumnBeforeControlLabel: "Add column before",
	tableColumnAfterControlLabel: "Add column after",
	tableColumnDeleteControlLabel: "Delete column",
	tableRowBeforeControlLabel: "Add row before",
	tableRowAfterControlLabel: "Add row after",
	tableRowDeleteControlLabel: "Delete row",
	tableToggleHeaderRowControlLabel: "Toggle header row",
	tableToggleHeaderColumnControlLabel: "Toggle header column",
	tableMergeCellsControlLabel: "Merge cells",
	tableSplitCellControlLabel: "Split cell",

	linkEditorInputLabel: "Enter URL",
	linkEditorInputPlaceholder: "https://example.com/",
	linkEditorExternalLink: "Open link in a new tab",
	linkEditorInternalLink: "Open link in the same tab",
	linkEditorSave: "Save",

	colorPickerCancel: "Cancel",
	colorPickerClear: "Clear color",
	colorPickerColorPicker: "Color picker",
	colorPickerPalette: "Color palette",
	colorPickerSave: "Save",
	colorPickerColorLabel: (color) => `Set text color ${color}`,

	slashMenuLabel: "Slash commands",
	slashMenuParagraphLabel: "Text",
	slashMenuDetailsLabel: "Collapsible section",
};

/** Labels after they are merged with `DEFAULT_LABELS`, the same type as `RichTextEditorLabels` because every label is required. Exported to match `@mantine/tiptap` */
export type ResolvedRichTextEditorLabels = RichTextEditorLabels;
