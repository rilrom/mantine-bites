import { RichTextEditor } from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";

const code = `
import { RichTextEditor } from '@mantine-bites/lexical';

function Demo() {
  return (
    <RichTextEditor>
      <RichTextEditor.Content placeholder="Write something" />
    </RichTextEditor>
  );
}
`;

function Demo() {
	return (
		<RichTextEditor>
			<RichTextEditor.Content placeholder="Write something" />
		</RichTextEditor>
	);
}

export const placeholder: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
