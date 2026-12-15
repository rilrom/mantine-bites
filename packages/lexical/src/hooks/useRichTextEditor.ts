import { useCallbackRef } from "@mantine/hooks";
import { useEffect, useRef, useState } from "react";
import {
	createRichTextEditor,
	type RichTextEditorOptions,
} from "../createRichTextEditor.js";

/** Creates an editor for `RichTextEditor` and disposes it on unmount, `options` are read once on mount */
export function useRichTextEditor(options: RichTextEditorOptions) {
	const [editor, setEditor] = useState(() => createRichTextEditor(options));
	const disposeTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);
	const disposed = useRef(false);

	const restore = useCallbackRef(() => {
		const state = editor.getEditorState();
		disposed.current = false;
		setEditor(
			createRichTextEditor({
				...options,
				editable: editor.isEditable(),
				$initialEditorState: state.isEmpty() ? null : JSON.stringify(state),
			}),
		);
	});

	// Strict mode and Fast Refresh rerun effects immediately, which cancels the disposal. A hidden Activity reruns them later, which needs a new editor.
	useEffect(() => {
		clearTimeout(disposeTimeout.current);

		if (disposed.current) {
			restore();
			return;
		}

		return () => {
			disposeTimeout.current = setTimeout(() => {
				disposed.current = true;
				editor.dispose();
			});
		};
	}, [editor, restore]);

	return editor;
}
