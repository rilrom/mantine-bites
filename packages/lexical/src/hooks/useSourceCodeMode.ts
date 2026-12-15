import { $generateHtmlFromNodes, $generateNodesFromDOM } from "@lexical/html";
import { useCallbackRef } from "@mantine/hooks";
import { $getRoot, $insertNodes, type LexicalEditor } from "lexical";
import { useRef, useState } from "react";

function $setHtml(editor: LexicalEditor, html: string) {
	const dom = new DOMParser().parseFromString(html, "text/html");
	const nodes = $generateNodesFromDOM(editor, dom);
	const root = $getRoot();
	root.clear();
	root.select();
	$insertNodes(nodes);
}

export function useSourceCodeMode(
	editor: LexicalEditor,
	onSourceCodeTextSwitch: ((active: boolean) => void) | undefined,
) {
	const [active, setActive] = useState(false);
	const [sourceCode, setSourceCode] = useState("");
	const initialSourceCode = useRef("");

	const toggle = useCallbackRef(() => {
		if (active) {
			if (sourceCode !== initialSourceCode.current) {
				editor.update(() => $setHtml(editor, sourceCode));
			}
		} else {
			const html = editor
				.getEditorState()
				.read(() => $generateHtmlFromNodes(editor, null));
			initialSourceCode.current = html;
			setSourceCode(html);
		}

		setActive(!active);
		onSourceCodeTextSwitch?.(!active);
	});

	return {
		sourceCodeMode: active,
		sourceCode,
		setSourceCode,
		toggleSourceCodeMode: toggle,
	};
}
