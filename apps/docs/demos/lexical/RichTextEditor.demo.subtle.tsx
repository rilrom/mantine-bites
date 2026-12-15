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
    <RichTextEditor editor={editor} variant="subtle">
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
          <RichTextEditor.Strikethrough />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.H1 />
          <RichTextEditor.H2 />
          <RichTextEditor.H3 />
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
		<RichTextEditor editor={editor} variant="subtle">
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>
					<RichTextEditor.Bold />
					<RichTextEditor.Italic />
					<RichTextEditor.Underline />
					<RichTextEditor.Strikethrough />
				</RichTextEditor.ControlsGroup>

				<RichTextEditor.ControlsGroup>
					<RichTextEditor.H1 />
					<RichTextEditor.H2 />
					<RichTextEditor.H3 />
				</RichTextEditor.ControlsGroup>
			</RichTextEditor.Toolbar>

			<RichTextEditor.Content />
		</RichTextEditor>
	);
}

export const subtle: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
