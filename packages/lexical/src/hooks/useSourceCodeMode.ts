import { $generateHtmlFromNodes, $generateNodesFromDOM } from "@lexical/html";
import { useCallbackRef } from "@mantine/hooks";
import { $getRoot, $insertNodes, type LexicalEditor } from "lexical";
import { useState } from "react";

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

	const toggle = useCallbackRef(() => {
		if (active) {
			editor.update(() => $setHtml(editor, sourceCode));
		} else {
			setSourceCode(
				editor
					.getEditorState()
					.read(() => $generateHtmlFromNodes(editor, null)),
			);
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
