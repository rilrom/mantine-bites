import type { RichTextEditorFactory } from "@mantine-bites/lexical";
import type { StylesApiData } from "../../components/styles-api.types";

export const RichTextEditorStylesApi: StylesApiData<RichTextEditorFactory> = {
	selectors: {
		root: "Root element that wraps the toolbar and the content.",
		toolbar: "Toolbar element that holds the controls groups.",
		controlsGroup: "Element that groups related controls together.",
		control: "Control button element.",
		controlIcon: "Icon rendered inside a control.",
		typography:
			"Mantine Typography wrapper around the content, adds typography styles.",
		content:
			"Element that contains the Lexical content editable and the placeholder.",
		placeholder: "Placeholder text displayed when the editor is empty.",
		sourceCode:
			"Textarea with the HTML source, shown by `RichTextEditor.SourceCode`.",
		linkEditor: "Wrapper element of the link editor input and save button.",
		linkEditorDropdown: "Popover dropdown of the link editor.",
		linkEditorInput: "URL input of the link editor.",
		linkEditorSave: "Save button of the link editor.",
		linkEditorExternalControl:
			"Button inside the link editor input that toggles opening the link in a new tab.",
		tableInsertDropdown: "Popover dropdown of the table insert control.",
		tableInsertGrid: "Grid of cells used to pick the size of a new table.",
		tableInsertCell: "Cell of the table insert grid.",
		tableInsertLabel:
			"Label under the table insert grid with the selected table size.",
		slashMenuDropdown: "Dropdown of the slash menu.",
		slashMenuOption: "Command in the slash menu.",
		slashMenuOptionIcon: "Icon of a command in the slash menu.",
		slashMenuOptionLabel: "Label of a command in the slash menu.",
	},

	vars: {},

	modifiers: [
		{
			modifier: "data-variant",
			selector: "root",
			value: "default | subtle",
		},
		{
			modifier: "data-sticky",
			selector: "toolbar",
			condition: "`sticky` prop is set",
		},
		{
			modifier: "data-active",
			selector: "control",
			condition: "Control is active for the current selection",
		},
		{
			modifier: "data-disabled",
			selector: "control",
			condition: "Control is disabled",
		},
		{
			modifier: "data-interactive",
			selector: "control",
			condition: "`interactive` prop is `true`",
		},
		{
			modifier: "data-active",
			selector: "tableInsertCell",
			condition: "Cell is inside the selected table size",
		},
		{
			modifier: "data-combobox-selected",
			selector: "slashMenuOption",
			condition: "Command is selected",
		},
		{
			modifier: "data-code-highlight",
			selector: "content",
			condition: "`withCodeHighlightStyles` prop is `true`",
		},
		{
			modifier: "data-invisible-characters",
			selector: "content",
			condition:
				"Invisible characters are shown by `RichTextEditor.InvisibleCharacters`",
		},
	],
};
