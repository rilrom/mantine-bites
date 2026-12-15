import { $createCodeNode } from "@lexical/code";
import { registerCodeHighlighting } from "@lexical/code-prism";
import {
	RichTextEditor,
	useRichTextEditorContext,
} from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";
import { $createTextNode, $getRoot } from "lexical";
import { useEffect } from "react";

const code = `
import { $createCodeNode } from '@lexical/code';
import { registerCodeHighlighting } from '@lexical/code-prism';
import { RichTextEditor, useRichTextEditorContext } from '@mantine-bites/lexical';
import { $createTextNode, $getRoot } from 'lexical';
import { useEffect } from 'react';

function $initialContent() {
  const code = $createCodeNode('javascript');
  code.append($createTextNode('const greeting = "Hello";\\nconsole.log(greeting);'));
  $getRoot().append(code);
}

function CodeHighlightPlugin() {
  const { editor } = useRichTextEditorContext();

  useEffect(() => registerCodeHighlighting(editor), [editor]);

  return null;
}

function Demo() {
  return (
    <RichTextEditor initialConfig={{ editorState: $initialContent }}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.CodeBlock />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />

      <CodeHighlightPlugin />
    </RichTextEditor>
  );
}
`;

function $initialContent() {
	const code = $createCodeNode("javascript");
	code.append(
		$createTextNode('const greeting = "Hello";\nconsole.log(greeting);'),
	);
	$getRoot().append(code);
}

function CodeHighlightPlugin() {
	const { editor } = useRichTextEditorContext();

	useEffect(() => registerCodeHighlighting(editor), [editor]);

	return null;
}

function Demo() {
	return (
		<RichTextEditor initialConfig={{ editorState: $initialContent }}>
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>
					<RichTextEditor.CodeBlock />
				</RichTextEditor.ControlsGroup>
			</RichTextEditor.Toolbar>

			<RichTextEditor.Content />

			<CodeHighlightPlugin />
		</RichTextEditor>
	);
}

export const codeHighlight: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
