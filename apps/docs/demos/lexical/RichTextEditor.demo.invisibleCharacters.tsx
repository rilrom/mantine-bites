import { RichTextEditor } from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";
import { $initialContent, initialContentCode } from "./_content";

const code = `
import { RichTextEditor } from '@mantine-bites/lexical';
${initialContentCode}

function Demo() {
  return (
    <RichTextEditor initialConfig={{ editorState: $initialContent }}>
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
	return (
		<RichTextEditor initialConfig={{ editorState: $initialContent }}>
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
