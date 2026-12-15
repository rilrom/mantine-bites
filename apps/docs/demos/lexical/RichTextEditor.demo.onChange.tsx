import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { Code } from "@mantine/core";
import {
	RichTextEditor,
	starterKit,
	useRichTextEditor,
} from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";
import { $getRoot, type EditorState } from "lexical";
import { useCallback, useState } from "react";

const code = `
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { Code } from '@mantine/core';
import { RichTextEditor, starterKit, useRichTextEditor } from '@mantine-bites/lexical';
import { $getRoot, type EditorState } from 'lexical';
import { useCallback, useState } from 'react';

function Demo() {
  const editor = useRichTextEditor({
    extensions: [starterKit()],
  });
  const [text, setText] = useState('');
  const handleChange = useCallback(
    (editorState: EditorState) =>
      editorState.read(() => setText($getRoot().getTextContent())),
    [],
  );

  return (
    <>
      <RichTextEditor editor={editor}>
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content placeholder="Type something" />

        <OnChangePlugin onChange={handleChange} />
      </RichTextEditor>

      <Code block mt="md">{text || 'Nothing typed yet'}</Code>
    </>
  );
}
`;

function Demo() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
	});
	const [text, setText] = useState("");
	const handleChange = useCallback(
		(editorState: EditorState) =>
			editorState.read(() => setText($getRoot().getTextContent())),
		[],
	);

	return (
		<>
			<RichTextEditor editor={editor}>
				<RichTextEditor.Toolbar>
					<RichTextEditor.ControlsGroup>
						<RichTextEditor.Bold />
						<RichTextEditor.Italic />
					</RichTextEditor.ControlsGroup>
				</RichTextEditor.Toolbar>

				<RichTextEditor.Content placeholder="Type something" />

				<OnChangePlugin onChange={handleChange} />
			</RichTextEditor>

			<Code block mt="md">
				{text || "Nothing typed yet"}
			</Code>
		</>
	);
}

export const onChange: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
