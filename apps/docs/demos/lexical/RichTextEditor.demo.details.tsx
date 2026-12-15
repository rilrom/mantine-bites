import {
	$createDetailsContentNode,
	$createDetailsNode,
	$createDetailsSummaryNode,
	RichTextEditor,
	starterKit,
	useRichTextEditor,
} from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";
import { $createParagraphNode, $createTextNode, $getRoot } from "lexical";

const code = `
import {
  $createDetailsContentNode,
  $createDetailsNode,
  $createDetailsSummaryNode,
  RichTextEditor,
  starterKit,
  useRichTextEditor,
} from '@mantine-bites/lexical';
import { $createParagraphNode, $createTextNode, $getRoot } from 'lexical';

function $initialContent() {
  const intro = $createParagraphNode();
  intro.append(
    $createTextNode('Select some paragraphs and click the details control to make them collapsible.')
  );

  const body = $createParagraphNode();
  body.append($createTextNode('This text is hidden until the section is expanded.'));

  const details = $createDetailsNode(true).append(
    $createDetailsSummaryNode().append($createTextNode('Click the arrow to collapse this section')),
    $createDetailsContentNode().append(body)
  );

  $getRoot().append(intro, details, $createParagraphNode());
}

function Demo() {
  const editor = useRichTextEditor({
    extensions: [starterKit()],
    $initialEditorState: $initialContent,
  });

  return (
    <RichTextEditor editor={editor}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.BulletList />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Details />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content />
    </RichTextEditor>
  );
}
`;

function $initialContent() {
	const intro = $createParagraphNode();
	intro.append(
		$createTextNode(
			"Select some paragraphs and click the details control to make them collapsible.",
		),
	);

	const body = $createParagraphNode();
	body.append(
		$createTextNode("This text is hidden until the section is expanded."),
	);

	const details = $createDetailsNode(true).append(
		$createDetailsSummaryNode().append(
			$createTextNode("Click the arrow to collapse this section"),
		),
		$createDetailsContentNode().append(body),
	);

	$getRoot().append(intro, details, $createParagraphNode());
}

function Demo() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
		$initialEditorState: $initialContent,
	});

	return (
		<RichTextEditor editor={editor}>
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>
					<RichTextEditor.Bold />
					<RichTextEditor.Italic />
					<RichTextEditor.BulletList />
				</RichTextEditor.ControlsGroup>

				<RichTextEditor.ControlsGroup>
					<RichTextEditor.Details />
				</RichTextEditor.ControlsGroup>
			</RichTextEditor.Toolbar>

			<RichTextEditor.Content />
		</RichTextEditor>
	);
}

export const details: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
