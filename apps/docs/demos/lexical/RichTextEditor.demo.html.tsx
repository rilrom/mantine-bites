import { $generateHtmlFromNodes, $generateNodesFromDOM } from "@lexical/html";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { Code } from "@mantine/core";
import {
	RichTextEditor,
	useRichTextEditorContext,
} from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";
import {
	$getRoot,
	$insertNodes,
	$setSelection,
	HISTORY_MERGE_TAG,
} from "lexical";
import { useEffect, useState } from "react";

const code = `
import { $generateHtmlFromNodes, $generateNodesFromDOM } from '@lexical/html';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { Code } from '@mantine/core';
import { RichTextEditor, useRichTextEditorContext } from '@mantine-bites/lexical';
import { $getRoot, $insertNodes, $setSelection, HISTORY_MERGE_TAG } from 'lexical';
import { useEffect, useState } from 'react';

const initialHtml = '<h2>Loaded from HTML</h2><p>Edit this <strong>content</strong>.</p>';

function HtmlPlugin({ html }: { html: string }) {
  const { editor } = useRichTextEditorContext();

  useEffect(() => {
    editor.update(
      () => {
        const dom = new DOMParser().parseFromString(html, 'text/html');
        $getRoot().clear().select();
        $insertNodes($generateNodesFromDOM(editor, dom));
        $setSelection(null);
      },
      { tag: HISTORY_MERGE_TAG }
    );
  }, [editor, html]);

  return null;
}

function Demo() {
  const [html, setHtml] = useState(initialHtml);

  return (
    <>
      <RichTextEditor>
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.H2 />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content />

        <HtmlPlugin html={initialHtml} />
        <OnChangePlugin
          ignoreSelectionChange
          onChange={(_, editor) => setHtml(editor.read(() => $generateHtmlFromNodes(editor)))}
        />
      </RichTextEditor>

      <Code block mt="md" style={{ whiteSpace: 'pre-wrap' }}>
        {html}
      </Code>
    </>
  );
}
`;

const initialHtml =
	"<h2>Loaded from HTML</h2><p>Edit this <strong>content</strong>.</p>";

function HtmlPlugin({ html }: { html: string }) {
	const { editor } = useRichTextEditorContext();

	useEffect(() => {
		editor.update(
			() => {
				const dom = new DOMParser().parseFromString(html, "text/html");
				$getRoot().clear().select();
				$insertNodes($generateNodesFromDOM(editor, dom));
				$setSelection(null);
			},
			{ tag: HISTORY_MERGE_TAG },
		);
	}, [editor, html]);

	return null;
}

function Demo() {
	const [html, setHtml] = useState(initialHtml);

	return (
		<>
			<RichTextEditor>
				<RichTextEditor.Toolbar>
					<RichTextEditor.ControlsGroup>
						<RichTextEditor.Bold />
						<RichTextEditor.Italic />
						<RichTextEditor.H2 />
					</RichTextEditor.ControlsGroup>
				</RichTextEditor.Toolbar>

				<RichTextEditor.Content />

				<HtmlPlugin html={initialHtml} />
				<OnChangePlugin
					ignoreSelectionChange
					onChange={(_, editor) =>
						setHtml(editor.read(() => $generateHtmlFromNodes(editor)))
					}
				/>
			</RichTextEditor>

			<Code block mt="md" style={{ whiteSpace: "pre-wrap" }}>
				{html}
			</Code>
		</>
	);
}

export const html: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
