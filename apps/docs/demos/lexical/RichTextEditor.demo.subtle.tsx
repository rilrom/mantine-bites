import { RichTextEditor } from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";
import { $initialContent, initialContentCode } from "./_content";

const code = `
import { RichTextEditor } from '@mantine-bites/lexical';
${initialContentCode}

function Demo() {
  return (
    <RichTextEditor variant="subtle" initialConfig={{ editorState: $initialContent }}>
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
	return (
		<RichTextEditor
			variant="subtle"
			initialConfig={{ editorState: $initialContent }}
		>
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
