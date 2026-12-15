import { $createCodeNode } from "@lexical/code";
import { CodePrismExtension } from "@lexical/code-prism";
import {
	RichTextEditor,
	starterKit,
	useRichTextEditor,
} from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";
import { $createTextNode, $getRoot } from "lexical";

const code = `
import { $createCodeNode } from '@lexical/code';
import { CodePrismExtension } from '@lexical/code-prism';
import {
  RichTextEditor,
  starterKit,
  useRichTextEditor,
} from '@mantine-bites/lexical';
import { $createTextNode, $getRoot } from 'lexical';

function $initialContent() {
  const code = $createCodeNode('javascript');
  code.append($createTextNode('const greeting = "Hello";\\nconsole.log(greeting);'));
  $getRoot().append(code);
}

function Demo() {
  const editor = useRichTextEditor({
    extensions: [starterKit(), CodePrismExtension],
    $initialEditorState: $initialContent,
  });

  return (
    <RichTextEditor editor={editor}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.CodeBlock />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />
    </RichTextEditor>
  );
}
`;

function $initialContent() {
	const code = $createCodeNode("javascript");
	code.append(
		$createTextNode('const greeting = "Hello";\nconsole.log(greeting);'),
	);
	$getRoot().append(code);
}

function Demo() {
	const editor = useRichTextEditor({
		extensions: [starterKit(), CodePrismExtension],
		$initialEditorState: $initialContent,
	});

	return (
		<RichTextEditor editor={editor}>
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>
					<RichTextEditor.CodeBlock />
				</RichTextEditor.ControlsGroup>
			</RichTextEditor.Toolbar>

			<RichTextEditor.Content />
		</RichTextEditor>
	);
}

export const codeHighlight: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
