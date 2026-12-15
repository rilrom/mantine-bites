import { RichTextEditor } from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";

const code = `
import { RichTextEditor } from '@mantine-bites/lexical';

function Demo() {
  return (
    <RichTextEditor>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Link initialExternal />
          <RichTextEditor.Unlink />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content placeholder="Select some text and press mod + K" />
    </RichTextEditor>
  );
}
`;

function Demo() {
	return (
		<RichTextEditor>
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>
					<RichTextEditor.Link initialExternal />
					<RichTextEditor.Unlink />
				</RichTextEditor.ControlsGroup>
			</RichTextEditor.Toolbar>

			<RichTextEditor.Content placeholder="Select some text and press mod + K" />
		</RichTextEditor>
	);
}

export const link: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
