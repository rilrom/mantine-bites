import { LexicalExtensionEditorComposer } from "@lexical/react/LexicalExtensionEditorComposer";
import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	type GetStylesApi,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import type { LexicalEditorWithDispose } from "lexical";
import {
	RichTextEditorContent,
	type RichTextEditorContentProps,
} from "./components/RichTextEditorContent.js";
import {
	RichTextEditorControl,
	type RichTextEditorControlProps,
} from "./components/RichTextEditorControl.js";
import {
	RichTextEditorControlsGroup,
	type RichTextEditorControlsGroupProps,
} from "./components/RichTextEditorControlsGroup.js";
import {
	RichTextEditorSlashMenu,
	type RichTextEditorSlashMenuProps,
} from "./components/RichTextEditorSlashMenu.js";
import {
	RichTextEditorToolbar,
	type RichTextEditorToolbarProps,
} from "./components/RichTextEditorToolbar.js";
import {
	RichTextEditorColorControl,
	type RichTextEditorColorControlProps,
} from "./controls/ColorControl.js";
import {
	RichTextEditorColorPickerControl,
	type RichTextEditorColorPickerControlProps,
} from "./controls/ColorPickerControl.js";
import * as controls from "./controls/controls.js";
import {
	RichTextEditorDetailsControl,
	type RichTextEditorDetailsControlProps,
} from "./controls/DetailsControl.js";
import {
	RichTextEditorImageUploadControl,
	type RichTextEditorImageUploadControlProps,
} from "./controls/ImageUploadControl.js";
import {
	RichTextEditorInvisibleCharactersControl,
	type RichTextEditorInvisibleCharactersControlProps,
} from "./controls/InvisibleCharactersControl.js";
import {
	RichTextEditorLinkControl,
	type RichTextEditorLinkControlProps,
} from "./controls/LinkControl.js";
import {
	RichTextEditorSourceCodeControl,
	type RichTextEditorSourceCodeControlProps,
} from "./controls/SourceCodeControl.js";
import {
	RichTextEditorTableInsertControl,
	type RichTextEditorTableInsertControlProps,
} from "./controls/TableInsertControl.js";
import { useInvisibleCharacters } from "./hooks/useInvisibleCharacters.js";
import { useRichTextEditorState } from "./hooks/useRichTextEditorState.js";
import { useSourceCodeMode } from "./hooks/useSourceCodeMode.js";
import { DEFAULT_LABELS, type RichTextEditorLabels } from "./labels.js";
import { RichTextEditorProvider } from "./RichTextEditor.context.js";
import classes from "./RichTextEditor.module.css";

export type RichTextEditorStylesNames =
	| "root"
	| "toolbar"
	| "controlsGroup"
	| "control"
	| "controlIcon"
	| "typography"
	| "content"
	| "placeholder"
	| "sourceCode"
	| "linkEditor"
	| "linkEditorDropdown"
	| "linkEditorInput"
	| "linkEditorSave"
	| "linkEditorExternalControl"
	| "tableInsertDropdown"
	| "tableInsertGrid"
	| "tableInsertCell"
	| "tableInsertLabel"
	| "slashMenuDropdown"
	| "slashMenuOption"
	| "slashMenuOptionIcon"
	| "slashMenuOptionLabel";

export type RichTextEditorVariant = "default" | "subtle";

export interface RichTextEditorProps
	extends BoxProps,
		StylesApiProps<RichTextEditorFactory>,
		ElementProps<"div"> {
	/** Editor created with `useRichTextEditor` or `createRichTextEditor` */
	editor: LexicalEditorWithDispose;
	/** Labels used in controls and editors, use to localize the component */
	labels?: Partial<RichTextEditorLabels>;
	/** Determines whether typography styles are applied to the content, `true` by default */
	withTypographyStyles?: boolean;
	/** Determines whether code highlight token styles are applied to code blocks, `true` by default */
	withCodeHighlightStyles?: boolean;
	/** Called when `RichTextEditor.SourceCode` switches between the rich text and the HTML source */
	onSourceCodeTextSwitch?: (isSourceCodeModeActive: boolean) => void;
	/** Toolbar, content, and any Lexical plugins */
	children?: React.ReactNode;
}

export type RichTextEditorFactory = Factory<{
	props: RichTextEditorProps;
	ref: HTMLDivElement;
	stylesNames: RichTextEditorStylesNames;
	variant: RichTextEditorVariant;
	staticComponents: {
		Content: typeof RichTextEditorContent;
		Control: typeof RichTextEditorControl;
		Toolbar: typeof RichTextEditorToolbar;
		ControlsGroup: typeof RichTextEditorControlsGroup;
		SlashMenu: typeof RichTextEditorSlashMenu;
		Bold: typeof controls.BoldControl;
		Italic: typeof controls.ItalicControl;
		Underline: typeof controls.UnderlineControl;
		Strikethrough: typeof controls.StrikeThroughControl;
		ClearFormatting: typeof controls.ClearFormattingControl;
		H1: typeof controls.H1Control;
		H2: typeof controls.H2Control;
		H3: typeof controls.H3Control;
		H4: typeof controls.H4Control;
		H5: typeof controls.H5Control;
		H6: typeof controls.H6Control;
		BulletList: typeof controls.BulletListControl;
		OrderedList: typeof controls.OrderedListControl;
		TaskList: typeof controls.TaskListControl;
		TaskListSink: typeof controls.TaskListSinkControl;
		TaskListLift: typeof controls.TaskListLiftControl;
		Link: typeof RichTextEditorLinkControl;
		Unlink: typeof controls.UnlinkControl;
		Blockquote: typeof controls.BlockquoteControl;
		AlignLeft: typeof controls.AlignLeftControl;
		AlignRight: typeof controls.AlignRightControl;
		AlignCenter: typeof controls.AlignCenterControl;
		AlignJustify: typeof controls.AlignJustifyControl;
		Superscript: typeof controls.SuperscriptControl;
		Subscript: typeof controls.SubscriptControl;
		Code: typeof controls.CodeControl;
		CodeBlock: typeof controls.CodeBlockControl;
		ColorPicker: typeof RichTextEditorColorPickerControl;
		Color: typeof RichTextEditorColorControl;
		Highlight: typeof controls.HighlightControl;
		Hr: typeof controls.HrControl;
		UnsetColor: typeof controls.UnsetColorControl;
		Undo: typeof controls.UndoControl;
		Redo: typeof controls.RedoControl;
		SourceCode: typeof RichTextEditorSourceCodeControl;
		InvisibleCharacters: typeof RichTextEditorInvisibleCharactersControl;
		Details: typeof RichTextEditorDetailsControl;
		ImageUpload: typeof RichTextEditorImageUploadControl;
		TableInsert: typeof RichTextEditorTableInsertControl;
		TableDelete: typeof controls.TableDeleteControl;
		TableColumnBefore: typeof controls.TableColumnBeforeControl;
		TableColumnAfter: typeof controls.TableColumnAfterControl;
		TableColumnDelete: typeof controls.TableColumnDeleteControl;
		TableRowBefore: typeof controls.TableRowBeforeControl;
		TableRowAfter: typeof controls.TableRowAfterControl;
		TableRowDelete: typeof controls.TableRowDeleteControl;
		TableToggleHeaderRow: typeof controls.TableToggleHeaderRowControl;
		TableToggleHeaderColumn: typeof controls.TableToggleHeaderColumnControl;
		TableMergeCells: typeof controls.TableMergeCellsControl;
		TableSplitCell: typeof controls.TableSplitCellControl;
	};
}>;

const defaultProps = {
	variant: "default",
	withTypographyStyles: true,
	withCodeHighlightStyles: true,
} satisfies Partial<RichTextEditorProps>;

interface RichTextEditorRootProps
	extends Omit<
		RichTextEditorProps,
		| "className"
		| "style"
		| "classNames"
		| "styles"
		| "vars"
		| "attributes"
		| "labels"
	> {
	getStyles: GetStylesApi<RichTextEditorFactory>;
	labels: RichTextEditorLabels;
}

function RichTextEditorRoot({
	editor,
	getStyles,
	labels,
	variant,
	unstyled,
	withTypographyStyles,
	withCodeHighlightStyles,
	onSourceCodeTextSwitch,
	children,
	...others
}: RichTextEditorRootProps) {
	const state = useRichTextEditorState(editor);
	const sourceCode = useSourceCodeMode(editor, onSourceCodeTextSwitch);
	const invisibleCharacters = useInvisibleCharacters(editor);

	return (
		<RichTextEditorProvider
			value={{
				editor,
				state,
				labels,
				getStyles,
				unstyled,
				withTypographyStyles,
				withCodeHighlightStyles,
				variant,
				...sourceCode,
				...invisibleCharacters,
			}}
		>
			<Box {...getStyles("root")} variant={variant} {...others}>
				{children}
			</Box>
		</RichTextEditorProvider>
	);
}

export const RichTextEditor = factory<RichTextEditorFactory>((_props) => {
	const props = useProps("RichTextEditor", defaultProps, _props);

	const {
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		editor,
		labels,
		...others
	} = props;

	const getStyles = useStyles<RichTextEditorFactory>({
		name: "RichTextEditor",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	});

	return (
		<LexicalExtensionEditorComposer initialEditor={editor}>
			<RichTextEditorRoot
				editor={editor}
				getStyles={getStyles}
				labels={{ ...DEFAULT_LABELS, ...labels }}
				unstyled={unstyled}
				{...others}
			/>
		</LexicalExtensionEditorComposer>
	);
});

RichTextEditor.classes = classes;

RichTextEditor.displayName = "RichTextEditor";

RichTextEditor.Content = RichTextEditorContent;
RichTextEditor.Control = RichTextEditorControl;
RichTextEditor.Toolbar = RichTextEditorToolbar;
RichTextEditor.ControlsGroup = RichTextEditorControlsGroup;
RichTextEditor.SlashMenu = RichTextEditorSlashMenu;
RichTextEditor.Bold = controls.BoldControl;
RichTextEditor.Italic = controls.ItalicControl;
RichTextEditor.Underline = controls.UnderlineControl;
RichTextEditor.Strikethrough = controls.StrikeThroughControl;
RichTextEditor.ClearFormatting = controls.ClearFormattingControl;
RichTextEditor.H1 = controls.H1Control;
RichTextEditor.H2 = controls.H2Control;
RichTextEditor.H3 = controls.H3Control;
RichTextEditor.H4 = controls.H4Control;
RichTextEditor.H5 = controls.H5Control;
RichTextEditor.H6 = controls.H6Control;
RichTextEditor.BulletList = controls.BulletListControl;
RichTextEditor.OrderedList = controls.OrderedListControl;
RichTextEditor.TaskList = controls.TaskListControl;
RichTextEditor.TaskListSink = controls.TaskListSinkControl;
RichTextEditor.TaskListLift = controls.TaskListLiftControl;
RichTextEditor.Link = RichTextEditorLinkControl;
RichTextEditor.Unlink = controls.UnlinkControl;
RichTextEditor.Blockquote = controls.BlockquoteControl;
RichTextEditor.AlignLeft = controls.AlignLeftControl;
RichTextEditor.AlignRight = controls.AlignRightControl;
RichTextEditor.AlignCenter = controls.AlignCenterControl;
RichTextEditor.AlignJustify = controls.AlignJustifyControl;
RichTextEditor.Superscript = controls.SuperscriptControl;
RichTextEditor.Subscript = controls.SubscriptControl;
RichTextEditor.Code = controls.CodeControl;
RichTextEditor.CodeBlock = controls.CodeBlockControl;
RichTextEditor.ColorPicker = RichTextEditorColorPickerControl;
RichTextEditor.Color = RichTextEditorColorControl;
RichTextEditor.Highlight = controls.HighlightControl;
RichTextEditor.Hr = controls.HrControl;
RichTextEditor.UnsetColor = controls.UnsetColorControl;
RichTextEditor.Undo = controls.UndoControl;
RichTextEditor.Redo = controls.RedoControl;
RichTextEditor.SourceCode = RichTextEditorSourceCodeControl;
RichTextEditor.InvisibleCharacters = RichTextEditorInvisibleCharactersControl;
RichTextEditor.Details = RichTextEditorDetailsControl;
RichTextEditor.ImageUpload = RichTextEditorImageUploadControl;
RichTextEditor.TableInsert = RichTextEditorTableInsertControl;
RichTextEditor.TableDelete = controls.TableDeleteControl;
RichTextEditor.TableColumnBefore = controls.TableColumnBeforeControl;
RichTextEditor.TableColumnAfter = controls.TableColumnAfterControl;
RichTextEditor.TableColumnDelete = controls.TableColumnDeleteControl;
RichTextEditor.TableRowBefore = controls.TableRowBeforeControl;
RichTextEditor.TableRowAfter = controls.TableRowAfterControl;
RichTextEditor.TableRowDelete = controls.TableRowDeleteControl;
RichTextEditor.TableToggleHeaderRow = controls.TableToggleHeaderRowControl;
RichTextEditor.TableToggleHeaderColumn =
	controls.TableToggleHeaderColumnControl;
RichTextEditor.TableMergeCells = controls.TableMergeCellsControl;
RichTextEditor.TableSplitCell = controls.TableSplitCellControl;

export namespace RichTextEditor {
	export type Props = RichTextEditorProps;
	export type StylesNames = RichTextEditorStylesNames;
	export type Factory = RichTextEditorFactory;

	export namespace Toolbar {
		export type Props = RichTextEditorToolbarProps;
	}

	export namespace Control {
		export type Props = RichTextEditorControlProps;
		export type ColorProps = RichTextEditorColorControlProps;
		export type ColorPickerProps = RichTextEditorColorPickerControlProps;
		export type LinkProps = RichTextEditorLinkControlProps;
		export type SourceCodeProps = RichTextEditorSourceCodeControlProps;
		export type InvisibleCharactersProps =
			RichTextEditorInvisibleCharactersControlProps;
		export type TableInsertProps = RichTextEditorTableInsertControlProps;
		export type DetailsProps = RichTextEditorDetailsControlProps;
		export type ImageUploadProps = RichTextEditorImageUploadControlProps;
	}

	export namespace Content {
		export type Props = RichTextEditorContentProps;
	}

	export namespace ControlsGroup {
		export type Props = RichTextEditorControlsGroupProps;
	}

	export namespace SlashMenu {
		export type Props = RichTextEditorSlashMenuProps;
	}
}
