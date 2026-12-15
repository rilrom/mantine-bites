import {
	RichTextEditor,
	starterKit,
	useRichTextEditor,
} from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";
import { $initialContent, initialContentCode } from "./_content";

const code = `
import { RichTextEditor, starterKit, useRichTextEditor } from '@mantine-bites/lexical';
${initialContentCode}

function Demo() {
  const editor = useRichTextEditor({
    extensions: [starterKit()],
    $initialEditorState: $initialContent,
  });

  return (
    <RichTextEditor editor={editor}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.BulletList />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.InvisibleCharacters />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />
    </RichTextEditor>
  );
}
`;

function Demo() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
		$initialEditorState: $initialContent,
	});

	return (
		<RichTextEditor editor={editor}>
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>
					<RichTextEditor.Bold />
					<RichTextEditor.Italic />
					<RichTextEditor.BulletList />
				</RichTextEditor.ControlsGroup>

				<RichTextEditor.ControlsGroup>
					<RichTextEditor.InvisibleCharacters />
				</RichTextEditor.ControlsGroup>
			</RichTextEditor.Toolbar>

			<RichTextEditor.Content />
		</RichTextEditor>
	);
}

export const invisibleCharacters: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
