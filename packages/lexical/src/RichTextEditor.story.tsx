import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { $createHeadingNode, $createQuoteNode } from "@lexical/rich-text";
import { Box, Code } from "@mantine/core";
import {
	$createParagraphNode,
	$createTextNode,
	$getRoot,
	type EditorState,
} from "lexical";
import { useState } from "react";
import { RichTextEditor, starterKit, useRichTextEditor } from "./index.js";

export default { title: "RichTextEditor" };

function $initialContent() {
	const heading = $createHeadingNode("h2");
	heading.append($createTextNode("Welcome to the Lexical rich text editor"));

	const intro = $createParagraphNode();
	intro.append(
		$createTextNode("RichTextEditor wraps "),
		$createTextNode("Lexical").toggleFormat("bold"),
		$createTextNode(" with Mantine controls. Select some text and try the "),
		$createTextNode("toolbar").toggleFormat("italic"),
		$createTextNode("."),
	);

	const quote = $createQuoteNode();
	quote.append(
		$createTextNode("Lexical is an extensible text editor framework."),
	);

	$getRoot().append(heading, intro, quote);
}

function FullToolbar({ sticky }: { sticky?: boolean }) {
	return (
		<RichTextEditor.Toolbar sticky={sticky}>
			<RichTextEditor.ControlsGroup>
				<RichTextEditor.Bold />
				<RichTextEditor.Italic />
				<RichTextEditor.Underline />
				<RichTextEditor.Strikethrough />
				<RichTextEditor.ClearFormatting />
				<RichTextEditor.Highlight />
				<RichTextEditor.Code />
			</RichTextEditor.ControlsGroup>

			<RichTextEditor.ControlsGroup>
				<RichTextEditor.H1 />
				<RichTextEditor.H2 />
				<RichTextEditor.H3 />
				<RichTextEditor.H4 />
			</RichTextEditor.ControlsGroup>

			<RichTextEditor.ControlsGroup>
				<RichTextEditor.Blockquote />
				<RichTextEditor.Hr />
				<RichTextEditor.BulletList />
				<RichTextEditor.OrderedList />
				<RichTextEditor.Subscript />
				<RichTextEditor.Superscript />
				<RichTextEditor.CodeBlock />
			</RichTextEditor.ControlsGroup>

			<RichTextEditor.ControlsGroup>
				<RichTextEditor.TaskList />
				<RichTextEditor.TaskListSink />
				<RichTextEditor.TaskListLift />
			</RichTextEditor.ControlsGroup>

			<RichTextEditor.ControlsGroup>
				<RichTextEditor.Link />
				<RichTextEditor.Unlink />
			</RichTextEditor.ControlsGroup>

			<RichTextEditor.ControlsGroup>
				<RichTextEditor.AlignLeft />
				<RichTextEditor.AlignCenter />
				<RichTextEditor.AlignJustify />
				<RichTextEditor.AlignRight />
			</RichTextEditor.ControlsGroup>

			<RichTextEditor.ControlsGroup>
				<RichTextEditor.ColorPicker
					colors={[
						"#25262b",
						"#868e96",
						"#fa5252",
						"#e64980",
						"#be4bdb",
						"#7950f2",
						"#4c6ef5",
						"#228be6",
						"#15aabf",
						"#12b886",
						"#40c057",
						"#82c91e",
						"#fab005",
						"#fd7e14",
					]}
				/>
				<RichTextEditor.Color color="#F03E3E" />
				<RichTextEditor.Color color="#7048E8" />
				<RichTextEditor.Color color="#1098AD" />
				<RichTextEditor.UnsetColor />
			</RichTextEditor.ControlsGroup>

			<RichTextEditor.ControlsGroup>
				<RichTextEditor.Undo />
				<RichTextEditor.Redo />
			</RichTextEditor.ControlsGroup>
		</RichTextEditor.Toolbar>
	);
}

export function Usage() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
		$initialEditorState: $initialContent,
	});

	return (
		<Box p={40}>
			<RichTextEditor editor={editor}>
				<FullToolbar />
				<RichTextEditor.Content />
			</RichTextEditor>
		</Box>
	);
}

export function Subtle() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
		$initialEditorState: $initialContent,
	});

	return (
		<Box p={40}>
			<RichTextEditor editor={editor} variant="subtle">
				<FullToolbar />
				<RichTextEditor.Content />
			</RichTextEditor>
		</Box>
	);
}

export function StickyToolbar() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
		$initialEditorState: $initialContent,
	});

	return (
		<Box p={40}>
			<RichTextEditor editor={editor}>
				<FullToolbar sticky />
				<RichTextEditor.Content mih={1600} />
			</RichTextEditor>
		</Box>
	);
}

export function Placeholder() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
	});

	return (
		<Box p={40}>
			<RichTextEditor editor={editor}>
				<RichTextEditor.Toolbar>
					<RichTextEditor.ControlsGroup>
						<RichTextEditor.Bold />
						<RichTextEditor.Italic />
					</RichTextEditor.ControlsGroup>
				</RichTextEditor.Toolbar>
				<RichTextEditor.Content placeholder="Write something" />
			</RichTextEditor>
		</Box>
	);
}

export function SlashMenu() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
	});

	return (
		<Box p={40}>
			<RichTextEditor editor={editor}>
				<RichTextEditor.Content placeholder="Type / for commands" />
				<RichTextEditor.SlashMenu />
			</RichTextEditor>
		</Box>
	);
}

export function ReadOnly() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
		$initialEditorState: $initialContent,
		editable: false,
	});

	return (
		<Box p={40}>
			<RichTextEditor editor={editor}>
				<FullToolbar />
				<RichTextEditor.Content />
			</RichTextEditor>
		</Box>
	);
}

export function OnChange() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
		$initialEditorState: $initialContent,
	});
	const [json, setJson] = useState("");

	return (
		<Box p={40}>
			<RichTextEditor editor={editor}>
				<FullToolbar />
				<RichTextEditor.Content />
				<OnChangePlugin
					onChange={(editorState: EditorState) =>
						setJson(JSON.stringify(editorState.toJSON(), null, 2))
					}
				/>
			</RichTextEditor>
			<Code block mt="md" mah={300} style={{ overflow: "auto" }}>
				{json}
			</Code>
		</Box>
	);
}
