import { buildEditorFromExtensions } from "@lexical/extension";
import { ReactExtension } from "@lexical/react/ReactExtension";
import { ReactProviderExtension } from "@lexical/react/ReactProviderExtension";
import {
	type AnyLexicalExtensionArgument,
	configExtension,
	defineExtension,
	type InitialEditorConfig,
	type LexicalEditorWithDispose,
} from "lexical";
import { createRichTextEditorTheme } from "./theme.js";
import { TEXT_COLOR_IMPORT } from "./utils/textColor.js";

export interface RichTextEditorOptions
	extends Pick<
		InitialEditorConfig,
		"editable" | "html" | "namespace" | "nodes" | "onError" | "theme"
	> {
	/** Lexical extensions that provide the editor features, use `starterKit()` for everything the built-in controls need */
	extensions: AnyLexicalExtensionArgument[];
	/** Initial content, a serialized state or a function that creates nodes */
	$initialEditorState?: InitialEditorConfig["$initialEditorState"];
}

/** Creates an editor for `RichTextEditor` outside of React, call `editor.dispose()` when it is no longer needed. */
export function createRichTextEditor({
	extensions,
	...config
}: RichTextEditorOptions): LexicalEditorWithDispose {
	return buildEditorFromExtensions(
		ReactProviderExtension,
		// RichTextEditor.Content renders the content editable instead.
		configExtension(ReactExtension, { contentEditable: null }),
		defineExtension({
			namespace: "RichTextEditor",
			...config,
			name: "@mantine-bites/lexical/Root",
			dependencies: [
				// Lexical merges nested theme objects in place, so every editor needs its own copy.
				defineExtension({
					name: "@mantine-bites/lexical/Theme",
					theme: createRichTextEditorTheme(),
				}),
				defineExtension({
					name: "@mantine-bites/lexical/TextColor",
					html: { import: TEXT_COLOR_IMPORT },
				}),
				...extensions,
			],
		}),
	);
}
