import type { LexicalEditor } from "lexical";
import { useCallback, useSyncExternalStore } from "react";
import type { RichTextEditorState } from "./useRichTextEditorState.js";

export function useControlStatus(
	editor: LexicalEditor,
	state: RichTextEditorState,
	getStatus:
		| ((state: RichTextEditorState, editor: LexicalEditor) => boolean)
		| undefined,
) {
	const subscribe = useCallback(
		(onChange: () => void) => editor.registerUpdateListener(onChange),
		[editor],
	);

	const getSnapshot = () =>
		getStatus &&
		editor.getEditorState().read(() => getStatus(state, editor), { editor });

	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
