import { Text } from "@mantine/core";
import {
	RichTextEditor,
	starterKit,
	useRichTextEditor,
	useRichTextEditorContext,
} from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";

const code = `
import { Text } from '@mantine/core';
import {
  RichTextEditor,
  starterKit,
  useRichTextEditor,
  useRichTextEditorContext,
} from '@mantine-bites/lexical';

function StatusBar() {
  const { state } = useRichTextEditorContext();

  return (
    <Text size="sm" c="dimmed" p="xs">
      Block: {state.blockType}, bold: {state.formats.bold ? 'yes' : 'no'}
    </Text>
  );
}

function Demo() {
  const editor = useRichTextEditor({
    extensions: [starterKit()],
  });

  return (
    <RichTextEditor editor={editor}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.H2 />
          <RichTextEditor.BulletList />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content placeholder="Change the format and watch the status bar" />

      <StatusBar />
    </RichTextEditor>
  );
}
`;

function StatusBar() {
	const { state } = useRichTextEditorContext();

	return (
		<Text size="sm" c="dimmed" p="xs">
			Block: {state.blockType}, bold: {state.formats.bold ? "yes" : "no"}
		</Text>
	);
}

function Demo() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
	});

	return (
		<RichTextEditor editor={editor}>
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>
					<RichTextEditor.Bold />
					<RichTextEditor.H2 />
					<RichTextEditor.BulletList />
				</RichTextEditor.ControlsGroup>
			</RichTextEditor.Toolbar>

			<RichTextEditor.Content placeholder="Change the format and watch the status bar" />

			<StatusBar />
		</RichTextEditor>
	);
}

export const editorContext: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
