import { HISTORIC_TAG, type LexicalEditor } from "lexical";
import { useCallback, useEffect, useRef, useState } from "react";
import { $getSlashMatch, type SlashMatch } from "../utils/slashMatch.js";

function isSameSlash(a: SlashMatch | null, b: SlashMatch | null) {
	return a?.nodeKey === b?.nodeKey && a?.offset === b?.offset;
}

/** Tracks the slash before the caret. A dismissed slash stays dismissed until the caret leaves it. */
export function useSlashMatch(editor: LexicalEditor) {
	const [match, setMatch] = useState<SlashMatch | null>(null);
	const dismissedRef = useRef<SlashMatch | null>(null);

	useEffect(
		() =>
			editor.registerUpdateListener(({ editorState, tags }) => {
				const next = editorState.read($getSlashMatch, { editor });

				// Undoing a command restores its slash, which should not open the menu again.
				if (
					tags.has(HISTORIC_TAG) ||
					!isSameSlash(next, dismissedRef.current)
				) {
					dismissedRef.current = tags.has(HISTORIC_TAG) ? next : null;
				}

				const visible = dismissedRef.current ? null : next;

				setMatch((current) =>
					isSameSlash(current, visible) && current?.query === visible?.query
						? current
						: visible,
				);
			}),
		[editor],
	);

	const dismiss = useCallback(() => {
		dismissedRef.current = match;
		setMatch(null);
	}, [match]);

	return { match, dismiss };
}
