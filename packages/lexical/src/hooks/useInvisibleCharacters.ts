import { useCallbackRef } from "@mantine/hooks";
import type { LexicalEditor } from "lexical";
import { useEffect, useState } from "react";

const INVISIBLE_SPACE_HIGHLIGHT = "mantine-bites-rte-space";

function getSpaceHighlight() {
	if (
		typeof CSS === "undefined" ||
		!("highlights" in CSS) ||
		typeof Highlight === "undefined"
	) {
		return null;
	}

	const existing = CSS.highlights.get(INVISIBLE_SPACE_HIGHLIGHT);

	if (existing) {
		return existing;
	}

	const highlight = new Highlight();
	CSS.highlights.set(INVISIBLE_SPACE_HIGHLIGHT, highlight);
	return highlight;
}

function getSpaceRanges(root: HTMLElement | null) {
	const ranges: Range[] = [];

	if (!root) {
		return ranges;
	}

	const walker = root.ownerDocument.createTreeWalker(
		root,
		NodeFilter.SHOW_TEXT,
	);

	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		for (const match of (node.textContent ?? "").matchAll(/ +/g)) {
			const range = root.ownerDocument.createRange();
			range.setStart(node, match.index);
			range.setEnd(node, match.index + match[0].length);
			ranges.push(range);
		}
	}

	return ranges;
}

export function useInvisibleCharacters(editor: LexicalEditor) {
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const highlight = visible ? getSpaceHighlight() : null;

		if (!highlight) {
			return;
		}

		let ranges: Range[] = [];

		const update = () => {
			for (const range of ranges) {
				highlight.delete(range);
			}

			ranges = getSpaceRanges(editor.getRootElement());

			for (const range of ranges) {
				highlight.add(range);
			}
		};

		const unregisterRoot = editor.registerRootListener(update);
		const unregisterUpdate = editor.registerUpdateListener(
			({ dirtyElements, dirtyLeaves }) => {
				if (dirtyElements.size > 0 || dirtyLeaves.size > 0) {
					update();
				}
			},
		);

		return () => {
			unregisterRoot();
			unregisterUpdate();

			for (const range of ranges) {
				highlight.delete(range);
			}
		};
	}, [editor, visible]);

	const toggle = useCallbackRef(() => setVisible((current) => !current));

	return {
		invisibleCharactersVisible: visible,
		toggleInvisibleCharacters: toggle,
	};
}
