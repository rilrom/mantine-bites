import { createSafeContext, type GetStylesApi } from "@mantine/core";
import type { LexicalEditor } from "lexical";
import type { RichTextEditorState } from "./hooks/useRichTextEditorState.js";
import type { RichTextEditorLabels } from "./labels.js";
import type { RichTextEditorFactory } from "./RichTextEditor.js";

export interface RichTextEditorContextValue {
	editor: LexicalEditor;
	state: RichTextEditorState;
	labels: RichTextEditorLabels;
	getStyles: GetStylesApi<RichTextEditorFactory>;
	withCodeHighlightStyles: boolean | undefined;
	withTypographyStyles: boolean | undefined;
	unstyled: boolean | undefined;
	variant: string | undefined;
	sourceCodeMode: boolean;
	sourceCode: string;
	setSourceCode: (value: string) => void;
	toggleSourceCodeMode: () => void;
	invisibleCharactersVisible: boolean;
	toggleInvisibleCharacters: () => void;
}

export const [RichTextEditorProvider, useRichTextEditorContext] =
	createSafeContext<RichTextEditorContextValue>(
		"RichTextEditor component was not found in the tree",
	);
