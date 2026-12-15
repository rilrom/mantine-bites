import { Switch } from "@mantine/core";
import {
	RichTextEditor,
	useRichTextEditorContext,
} from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";

const code = `
import { Switch } from '@mantine/core';
import { RichTextEditor, useRichTextEditorContext } from '@mantine-bites/lexical';

function EditableSwitch() {
  const { editor, state } = useRichTextEditorContext();

  return (
    <Switch
      label="Editable"
      checked={state.isEditable}
      onChange={(event) => editor.setEditable(event.currentTarget.checked)}
    />
  );
}

function Demo() {
  return (
    <RichTextEditor initialConfig={{ editable: false }}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
        </RichTextEditor.ControlsGroup>

        <EditableSwitch />
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content placeholder="Turn on the switch to type" />
    </RichTextEditor>
  );
}
`;

function EditableSwitch() {
	const { editor, state } = useRichTextEditorContext();

	return (
		<Switch
			label="Editable"
			checked={state.isEditable}
			onChange={(event) => editor.setEditable(event.currentTarget.checked)}
		/>
	);
}

function Demo() {
	return (
		<RichTextEditor initialConfig={{ editable: false }}>
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>
					<RichTextEditor.Bold />
					<RichTextEditor.Italic />
				</RichTextEditor.ControlsGroup>

				<EditableSwitch />
			</RichTextEditor.Toolbar>

			<RichTextEditor.Content placeholder="Turn on the switch to type" />
		</RichTextEditor>
	);
}

export const readOnly: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
