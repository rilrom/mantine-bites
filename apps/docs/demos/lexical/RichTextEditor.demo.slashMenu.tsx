import {
	DEFAULT_SLASH_COMMANDS,
	RichTextEditor,
	type RichTextEditorSlashCommand,
	starterKit,
	useRichTextEditor,
} from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";
import { $getSelection } from "lexical";

const code = `
import {
  DEFAULT_SLASH_COMMANDS,
  RichTextEditor,
  type RichTextEditorSlashCommand,
  starterKit,
  useRichTextEditor,
} from '@mantine-bites/lexical';
import { $getSelection } from 'lexical';

const insertDate: RichTextEditorSlashCommand = {
  id: 'date',
  label: "Today's date",
  keywords: ['today'],
  operation: () => {
    $getSelection()?.insertText(new Date().toLocaleDateString('en-US'));
  },
};

const commands = [...DEFAULT_SLASH_COMMANDS, insertDate];

function Demo() {
  const editor = useRichTextEditor({
    extensions: [starterKit()],
  });

  return (
    <RichTextEditor editor={editor}>
      <RichTextEditor.Content placeholder="Type / for commands" />
      <RichTextEditor.SlashMenu commands={commands} />
    </RichTextEditor>
  );
}
`;

const insertDate: RichTextEditorSlashCommand = {
	id: "date",
	label: "Today's date",
	keywords: ["today"],
	operation: () => {
		$getSelection()?.insertText(new Date().toLocaleDateString("en-US"));
	},
};

const commands = [...DEFAULT_SLASH_COMMANDS, insertDate];

function Demo() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
	});

	return (
		<RichTextEditor editor={editor}>
			<RichTextEditor.Content placeholder="Type / for commands" />
			<RichTextEditor.SlashMenu commands={commands} />
		</RichTextEditor>
	);
}

export const slashMenu: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
