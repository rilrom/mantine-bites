import { $createHeadingNode, $createQuoteNode } from "@lexical/rich-text";
import { $createParagraphNode, $createTextNode, $getRoot } from "lexical";

export function $initialContent() {
	const heading = $createHeadingNode("h2");
	heading.append($createTextNode("Welcome to Mantine rich text editor"));

	const intro = $createParagraphNode();
	intro.append(
		$createTextNode("RichTextEditor").toggleFormat("code"),
		$createTextNode(" is built on "),
		$createTextNode("Lexical").toggleFormat("bold"),
		$createTextNode(" and styled with Mantine. Select some text and use the "),
		$createTextNode("toolbar").toggleFormat("italic"),
		$createTextNode(" to format it."),
	);

	const quote = $createQuoteNode();
	quote.append(
		$createTextNode("Lexical is an extensible text editor framework."),
	);

	$getRoot().append(heading, intro, quote);
}

export const initialContentCode = `import { $createHeadingNode, $createQuoteNode } from '@lexical/rich-text';
import { $createParagraphNode, $createTextNode, $getRoot } from 'lexical';

function $initialContent() {
  const heading = $createHeadingNode('h2');
  heading.append($createTextNode('Welcome to Mantine rich text editor'));

  const intro = $createParagraphNode();
  intro.append(
    $createTextNode('RichTextEditor').toggleFormat('code'),
    $createTextNode(' is built on '),
    $createTextNode('Lexical').toggleFormat('bold'),
    $createTextNode(' and styled with Mantine. Select some text and use the '),
    $createTextNode('toolbar').toggleFormat('italic'),
    $createTextNode(' to format it.'),
  );

  const quote = $createQuoteNode();
  quote.append($createTextNode('Lexical is an extensible text editor framework.'));

  $getRoot().append(heading, intro, quote);
}`;
