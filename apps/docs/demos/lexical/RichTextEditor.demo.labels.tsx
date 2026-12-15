import {
	RichTextEditor,
	starterKit,
	useRichTextEditor,
} from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";

const code = `
import { RichTextEditor, starterKit, useRichTextEditor } from '@mantine-bites/lexical';

function Demo() {
  const editor = useRichTextEditor({
    extensions: [starterKit()],
  });

  return (
    <RichTextEditor
      editor={editor}
      labels={{
        boldControlLabel: 'Gras',
        italicControlLabel: 'Italique',
        underlineControlLabel: 'Souligné',
      }}
    >
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content placeholder="Hover over the controls" />
    </RichTextEditor>
  );
}
`;

function Demo() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
	});

	return (
		<RichTextEditor
			editor={editor}
			labels={{
				boldControlLabel: "Gras",
				italicControlLabel: "Italique",
				underlineControlLabel: "Souligné",
			}}
		>
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>
					<RichTextEditor.Bold />
					<RichTextEditor.Italic />
					<RichTextEditor.Underline />
				</RichTextEditor.ControlsGroup>
			</RichTextEditor.Toolbar>

			<RichTextEditor.Content placeholder="Hover over the controls" />
		</RichTextEditor>
	);
}

export const labels: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
