import { $createCodeNode } from "@lexical/code";
import { getPeerDependencyFromEditor } from "@lexical/extension";
import { HistoryExtension } from "@lexical/history";
import { $generateHtmlFromNodes, $generateNodesFromDOM } from "@lexical/html";
import {
	$createAutoLinkNode,
	$createLinkNode,
	LinkExtension,
	TOGGLE_LINK_COMMAND,
} from "@lexical/link";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import {
	$createTableNodeWithDimensions,
	$createTableSelectionFrom,
	$isTableCellNode,
	$isTableNode,
	$isTableRowNode,
	type TableCellNode,
} from "@lexical/table";
import { createTheme, MantineProvider } from "@mantine/core";
import { render, screen, tests } from "@mantine-tests/core";
import {
	act,
	fireEvent,
	render as renderWithProvider,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import {
	$create,
	$createLineBreakNode,
	$createNodeSelection,
	$createParagraphNode,
	$createTextNode,
	$getRoot,
	$getSelection,
	$isElementNode,
	$isNodeSelection,
	$isRangeSelection,
	$setSelection,
	configExtension,
	DELETE_CHARACTER_COMMAND,
	defineExtension,
	INSERT_PARAGRAPH_COMMAND,
	KEY_ARROW_DOWN_COMMAND,
	KEY_ARROW_UP_COMMAND,
	KEY_ENTER_COMMAND,
	KEY_ESCAPE_COMMAND,
	KEY_TAB_COMMAND,
	type LexicalCommand,
	type LexicalEditor,
	type LexicalEditorWithDispose,
	type LexicalNode,
	PASTE_COMMAND,
	REDO_COMMAND,
	TextNode,
	UNDO_COMMAND,
} from "lexical";
import { Activity, StrictMode } from "react";
import {
	$createDetailsContentNode,
	$createDetailsNode,
	$createDetailsSummaryNode,
	$createImageNode,
	$isDetailsContentNode,
	$isDetailsNode,
	$isDetailsSummaryNode,
	createControl,
	createRichTextEditor,
	DEFAULT_LABELS,
	DEFAULT_SLASH_COMMANDS,
	type DetailsContentNode,
	type DetailsSummaryNode,
	INSERT_IMAGE_COMMAND,
	RICH_TEXT_EDITOR_NODES,
	RICH_TEXT_EDITOR_THEME,
	RichTextEditor,
	type RichTextEditorContentProps,
	type RichTextEditorContentStylesNames,
	type RichTextEditorControlProps,
	type RichTextEditorControlStylesNames,
	type RichTextEditorControlsGroupProps,
	type RichTextEditorControlsGroupStylesNames,
	type RichTextEditorOptions,
	type RichTextEditorProps,
	type RichTextEditorSlashMenuProps,
	type RichTextEditorStylesNames,
	type RichTextEditorToolbarProps,
	type RichTextEditorToolbarStylesNames,
	type StarterKitOptions,
	starterKit,
	UPLOAD_IMAGES_COMMAND,
	useRichTextEditor,
} from "./index.js";

function createTestEditor(options?: Partial<RichTextEditorOptions>) {
	return createRichTextEditor({ extensions: [starterKit()], ...options });
}

const defaultProps: RichTextEditorProps = {
	editor: createTestEditor(),
	children: <RichTextEditor.Content />,
};

function renderEditor(
	toolbar: React.ReactNode,
	{
		options,
		...props
	}: Partial<RichTextEditorProps> & {
		options?: Partial<RichTextEditorOptions>;
	} = {},
) {
	const editor = createTestEditor(options);

	const result = render(
		<RichTextEditor editor={editor} {...props}>
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>{toolbar}</RichTextEditor.ControlsGroup>
			</RichTextEditor.Toolbar>
			<RichTextEditor.Content data-testid="content" />
		</RichTextEditor>,
	);

	return { ...result, editor };
}

function renderImageEditor(
	toolbar: React.ReactNode,
	image: Exclude<StarterKitOptions["image"], false>,
) {
	return renderEditor(toolbar, {
		options: { extensions: [starterKit({ image })] },
	});
}

async function updateEditor(editor: LexicalEditor, update: () => void) {
	await act(async () => {
		editor.update(update, { discrete: true });
	});
}

async function fillAndSelect(editor: LexicalEditor, text: string) {
	await updateEditor(editor, () => {
		const paragraph = $createParagraphNode();
		paragraph.append($createTextNode(text));
		$getRoot().clear().append(paragraph);
		paragraph.select(0, paragraph.getChildrenSize());
	});
}

async function fillTable(
	editor: LexicalEditor,
	rows: number,
	columns: number,
	select: (cells: TableCellNode[]) => void = ([cell]) => cell?.selectStart(),
) {
	await updateEditor(editor, () => {
		const table = $createTableNodeWithDimensions(rows, columns, false);
		$getRoot().clear().append(table, $createParagraphNode());
		select($tableCells());
	});
}

function $tableCells() {
	const table = $getRoot().getChildren().find($isTableNode);

	if (!table) {
		throw new Error("Table was not created");
	}

	return table
		.getChildren()
		.filter($isTableRowNode)
		.flatMap((row) => row.getChildren().filter($isTableCellNode));
}

function $paragraph(text: string) {
	return $createParagraphNode().append($createTextNode(text));
}

type Shape = string | [string, Shape[]];

function $shape(node: LexicalNode): Shape {
	return $isElementNode(node)
		? [node.getType(), node.getChildren().map($shape)]
		: node.getTextContent();
}

function $firstDetails() {
	const details = $getRoot().getFirstChild();

	if (!$isDetailsNode(details)) {
		throw new Error("Expected a details block");
	}

	return details;
}

function $firstDetailsSummary() {
	const summary = $firstDetails().getFirstChild();

	if (!$isDetailsSummaryNode(summary)) {
		throw new Error("Expected a details summary");
	}

	return summary;
}

function readShape(editor: LexicalEditor) {
	return editor
		.getEditorState()
		.read(() => $getRoot().getChildren().map($shape)) as [string, Shape[]][];
}

function importHtml(editor: LexicalEditor, html: string) {
	act(() => {
		editor.update(
			() => {
				const dom = new DOMParser().parseFromString(html, "text/html");
				$getRoot()
					.clear()
					.append(...$generateNodesFromDOM(editor, dom));
			},
			{ discrete: true },
		);
	});
}

async function fillDetails(
	editor: LexicalEditor,
	select: (
		content: DetailsContentNode,
		summary: DetailsSummaryNode,
	) => void = () => {},
	open = true,
) {
	await updateEditor(editor, () => {
		const summary = $createDetailsSummaryNode().append(
			$createTextNode("Summary"),
		);
		const content = $createDetailsContentNode().append($paragraph("Body"));
		$getRoot()
			.clear()
			.append(
				$createDetailsNode(open).append(summary, content),
				$createParagraphNode(),
			);
		select(content, summary);
	});
}

function tableShape() {
	const rows = Array.from(contentElement().querySelectorAll("tr"));
	return rows.map((row) => row.children.length);
}

function contentElement() {
	const element = screen
		.getByTestId("content")
		.querySelector<HTMLElement>("[contenteditable]");

	if (!element) {
		throw new Error("Content editable was not rendered");
	}

	return element;
}

function imageFile(name = "photo.png") {
	return new File(["image"], name, { type: "image/png" });
}

function pasteEvent(files: File[]) {
	return Object.assign(new ClipboardEvent("paste", { cancelable: true }), {
		clipboardData: { files, getData: () => "", types: [] },
	});
}

function deferred<T>() {
	let resolve: (value: T) => void = () => {};
	const promise = new Promise<T>((done) => {
		resolve = done;
	});
	return { promise, resolve };
}

function fileInput(container: HTMLElement) {
	const input = container.querySelector<HTMLInputElement>('input[type="file"]');

	if (!input) {
		throw new Error("File input was not rendered");
	}

	return input;
}

async function fillAndCollapse(editor: LexicalEditor, text: string) {
	await updateEditor(editor, () => {
		const paragraph = $paragraph(text);
		$getRoot().clear().append(paragraph);
		paragraph.selectEnd();
	});
}

async function toggleSourceCode() {
	await userEvent.click(
		screen.getByRole("button", { name: DEFAULT_LABELS.sourceCodeControlLabel }),
	);
}

async function saveLink(url: string) {
	await userEvent.click(
		screen.getByRole("button", { name: DEFAULT_LABELS.linkControlLabel }),
	);
	await userEvent.type(
		screen.getByRole("textbox", { name: DEFAULT_LABELS.linkEditorInputLabel }),
		url,
	);
	await userEvent.click(
		screen.getByRole("button", { name: DEFAULT_LABELS.linkEditorSave }),
	);
}

function serializedImages(editor: LexicalEditor) {
	const images: Record<string, unknown>[] = [];
	const visit = (node: Record<string, unknown>) => {
		if (node.type === "image") {
			images.push(node);
		}

		const children = node.children;

		if (Array.isArray(children)) {
			children.forEach(visit);
		}
	};
	visit(
		editor.getEditorState().toJSON().root as unknown as Record<string, unknown>,
	);
	return images;
}

function readHtml(editor: LexicalEditor) {
	return editor
		.getEditorState()
		.read(() => $generateHtmlFromNodes(editor, null));
}

function readText(editor: LexicalEditor) {
	return editor.getEditorState().read(() => $getRoot().getTextContent());
}

describe("@mantine-bites/lexical/RichTextEditor", () => {
	tests.itSupportsSystemProps<RichTextEditorProps, RichTextEditorStylesNames>({
		component: RichTextEditor,
		props: defaultProps,
		styleProps: true,
		extend: true,
		variant: true,
		classes: true,
		refType: HTMLDivElement,
		displayName: "RichTextEditor",
		stylesApiSelectors: ["root", "typography", "content"],
	});

	it("renders an editable content element", () => {
		renderEditor(null);
		expect(contentElement()).toHaveAttribute("contenteditable", "true");
	});

	it("renders the placeholder when the editor is empty", () => {
		render(
			<RichTextEditor editor={createTestEditor()}>
				<RichTextEditor.Content placeholder="Start typing" />
			</RichTextEditor>,
		);

		expect(screen.getByText("Start typing")).toBeInTheDocument();
	});

	it("labels controls with default labels", () => {
		renderEditor(
			<>
				<RichTextEditor.Bold />
				<RichTextEditor.Italic />
				<RichTextEditor.H1 />
			</>,
		);

		expect(screen.getByRole("button", { name: "Bold" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Italic" })).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Heading 1" }),
		).toBeInTheDocument();
	});

	it("supports custom labels", () => {
		renderEditor(<RichTextEditor.Bold />, {
			labels: { boldControlLabel: "Gras" },
		});

		expect(screen.getByRole("button", { name: "Gras" })).toBeInTheDocument();
	});

	it("applies bold to the selection and marks the control active", async () => {
		const { editor } = renderEditor(<RichTextEditor.Bold />);
		await fillAndSelect(editor, "Hello");

		const button = screen.getByRole("button", { name: "Bold" });
		expect(button).toHaveAttribute("aria-pressed", "false");

		await userEvent.click(button);

		expect(contentElement().querySelector("strong")).toHaveTextContent("Hello");
		expect(button).toHaveAttribute("aria-pressed", "true");
	});

	it("toggles a heading block on and off", async () => {
		const { editor } = renderEditor(<RichTextEditor.H2 />);
		await fillAndSelect(editor, "Title");

		const button = screen.getByRole("button", { name: "Heading 2" });

		await userEvent.click(button);
		expect(contentElement().querySelector("h2")).toHaveTextContent("Title");
		expect(button).toHaveAttribute("data-active");

		await userEvent.click(button);
		expect(contentElement().querySelector("h2")).toBeNull();
		expect(contentElement().querySelector("p")).toHaveTextContent("Title");
	});

	it("wraps the selection in a bullet list", async () => {
		const { editor } = renderEditor(<RichTextEditor.BulletList />);
		await fillAndSelect(editor, "Item");

		await userEvent.click(screen.getByRole("button", { name: "Bullet list" }));

		expect(contentElement().querySelector("ul li")).toHaveTextContent("Item");
	});

	it("disables undo until there is history", async () => {
		const { editor } = renderEditor(
			<>
				<RichTextEditor.Undo />
				<RichTextEditor.Redo />
			</>,
		);

		const undo = screen.getByRole("button", { name: "Undo" });
		expect(undo).toBeDisabled();
		expect(screen.getByRole("button", { name: "Redo" })).toBeDisabled();

		await fillAndSelect(editor, "Hello");
		await fillAndSelect(editor, "Hello again");
		expect(undo).not.toBeDisabled();

		await userEvent.click(undo);
		expect(contentElement()).toHaveTextContent(/^Hello$/);
		expect(screen.getByRole("button", { name: "Redo" })).not.toBeDisabled();
	});

	it("adds a link from the link editor", async () => {
		const { editor } = renderEditor(<RichTextEditor.Link />);
		await fillAndSelect(editor, "Mantine");

		await userEvent.click(screen.getByRole("button", { name: "Link" }));
		await userEvent.type(
			screen.getByRole("textbox", { name: "Enter URL" }),
			"https://mantine.dev",
		);
		await userEvent.click(screen.getByRole("button", { name: "Save" }));

		const link = contentElement().querySelector("a");
		expect(link).toHaveAttribute("href", "https://mantine.dev");
		expect(link).toHaveTextContent("Mantine");
	});

	it("opens the link editor on the edit-link window event", async () => {
		renderEditor(<RichTextEditor.Link />);

		act(() => {
			window.dispatchEvent(new Event("edit-link"));
		});

		expect(
			await screen.findByRole("textbox", { name: "Enter URL" }),
		).toBeInTheDocument();
	});

	it("passes the root variant to the toolbar, groups, and controls", () => {
		renderEditor(<RichTextEditor.Bold />, { variant: "subtle" });

		expect(screen.getByRole("toolbar")).toHaveAttribute(
			"data-variant",
			"subtle",
		);
		expect(screen.getByRole("group")).toHaveAttribute("data-variant", "subtle");
		expect(screen.getByRole("button", { name: "Bold" })).toHaveAttribute(
			"data-variant",
			"subtle",
		);
	});

	it("omits aria-pressed on controls without an active state", () => {
		renderEditor(<RichTextEditor.Hr />);

		const button = screen.getByRole("button", { name: "Horizontal line" });
		expect(button).not.toHaveAttribute("aria-pressed");
		expect(button).toHaveAttribute("data-rich-text-editor-control");
	});

	it("reads link control default props from the theme", async () => {
		const theme = createTheme({
			components: {
				RichTextEditorLinkControl: { defaultProps: { initialExternal: true } },
			},
		});

		renderWithProvider(
			<MantineProvider theme={theme}>
				<RichTextEditor editor={createTestEditor()}>
					<RichTextEditor.Toolbar>
						<RichTextEditor.Link />
					</RichTextEditor.Toolbar>
					<RichTextEditor.Content />
				</RichTextEditor>
			</MantineProvider>,
		);

		await userEvent.click(screen.getByRole("button", { name: "Link" }));

		expect(
			await screen.findByRole("button", { name: "Open link in a new tab" }),
		).toHaveAttribute("aria-pressed", "true");
	});

	it("shows the HTML source and disables other controls in source code mode", async () => {
		const onSourceCodeTextSwitch = jest.fn();
		const { editor } = renderEditor(
			<>
				<RichTextEditor.Bold />
				<RichTextEditor.SourceCode />
			</>,
			{ onSourceCodeTextSwitch },
		);
		await fillAndSelect(editor, "Hello");

		const toggle = screen.getByRole("button", {
			name: "Switch between text/source code",
		});
		await userEvent.click(toggle);

		const source = screen.getByRole("textbox", { name: "HTML source code" });
		expect((source as HTMLTextAreaElement).value).toMatch(/<p[^>]*>.*Hello/);
		expect(contentElement()).not.toBeVisible();
		expect(toggle).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByRole("button", { name: "Bold" })).toBeDisabled();
		expect(onSourceCodeTextSwitch).toHaveBeenLastCalledWith(true);
	});

	it("keeps built-in controls disabled in source code mode when disabled is false", async () => {
		renderEditor(
			<>
				<RichTextEditor.Bold disabled={false} />
				<RichTextEditor.Link disabled={false} />
				<RichTextEditor.SourceCode />
			</>,
		);

		await userEvent.click(
			screen.getByRole("button", { name: "Switch between text/source code" }),
		);
		expect(screen.getByRole("button", { name: "Bold" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Link" })).toBeDisabled();
	});

	it("applies the edited HTML when leaving source code mode", async () => {
		const onSourceCodeTextSwitch = jest.fn();
		renderEditor(<RichTextEditor.SourceCode />, { onSourceCodeTextSwitch });

		const toggle = screen.getByRole("button", {
			name: "Switch between text/source code",
		});
		await userEvent.click(toggle);

		const source = screen.getByRole("textbox", { name: "HTML source code" });
		await userEvent.clear(source);
		await userEvent.type(source, "<h2>Title</h2>");
		await userEvent.click(toggle);

		expect(
			screen.queryByRole("textbox", { name: "HTML source code" }),
		).not.toBeInTheDocument();
		expect(contentElement().querySelector("h2")).toHaveTextContent("Title");
		expect(onSourceCodeTextSwitch).toHaveBeenLastCalledWith(false);
	});

	it("toggles invisible characters on the content", async () => {
		renderEditor(<RichTextEditor.InvisibleCharacters />);

		const toggle = screen.getByRole("button", {
			name: "Toggle invisible characters",
		});
		const content = screen.getByTestId("content");
		expect(toggle).toHaveAttribute("aria-pressed", "false");
		expect(content).not.toHaveAttribute("data-invisible-characters");

		await userEvent.click(toggle);
		expect(toggle).toHaveAttribute("aria-pressed", "true");
		expect(content).toHaveAttribute("data-invisible-characters");

		await userEvent.click(toggle);
		expect(toggle).toHaveAttribute("aria-pressed", "false");
		expect(content).not.toHaveAttribute("data-invisible-characters");
	});

	it("disables the invisible characters control in source code mode and when read only", async () => {
		const { unmount } = renderEditor(
			<>
				<RichTextEditor.InvisibleCharacters />
				<RichTextEditor.SourceCode />
			</>,
		);
		const toggle = screen.getByRole("button", {
			name: "Toggle invisible characters",
		});
		expect(toggle).not.toBeDisabled();

		await userEvent.click(
			screen.getByRole("button", { name: "Switch between text/source code" }),
		);
		expect(toggle).toBeDisabled();
		unmount();

		renderEditor(<RichTextEditor.InvisibleCharacters />, {
			options: { editable: false },
		});
		expect(
			screen.getByRole("button", { name: "Toggle invisible characters" }),
		).toBeDisabled();
	});

	it("keeps the editor text and HTML unchanged while invisible characters are shown", async () => {
		const { editor } = renderEditor(<RichTextEditor.InvisibleCharacters />);

		await updateEditor(editor, () => {
			const paragraph = $createParagraphNode();
			paragraph.append(
				$createTextNode("Hello world"),
				$createLineBreakNode(),
				$createTextNode("next line"),
			);
			$getRoot().clear().append(paragraph, $createParagraphNode());
		});

		const read = () => ({
			text: editor.getEditorState().read(() => $getRoot().getTextContent()),
			html: editor
				.getEditorState()
				.read(() => $generateHtmlFromNodes(editor, null)),
			dom: contentElement().innerHTML,
		});
		const before = read();

		await userEvent.click(
			screen.getByRole("button", { name: "Toggle invisible characters" }),
		);

		expect(read()).toEqual(before);
		expect(before.text).toBe("Hello world\nnext line\n\n");
	});

	it("highlights spaces with the CSS Custom Highlight API", async () => {
		const highlights = new Map<string, Set<Range>>();
		const globals = globalThis as Record<string, unknown>;
		const previous = { CSS: globals.CSS, Highlight: globals.Highlight };
		globals.CSS = { highlights };
		globals.Highlight = Set;

		try {
			const { editor } = renderEditor(<RichTextEditor.InvisibleCharacters />);
			await fillAndSelect(editor, "a b  c");
			const toggle = screen.getByRole("button", {
				name: "Toggle invisible characters",
			});

			await userEvent.click(toggle);
			const ranges = [...(highlights.get("mantine-bites-rte-space") ?? [])];
			expect(ranges.map((range) => range.toString())).toEqual([" ", "  "]);

			await fillAndSelect(editor, "a b c d");
			expect(highlights.get("mantine-bites-rte-space")?.size).toBe(3);

			await userEvent.click(toggle);
			expect(highlights.get("mantine-bites-rte-space")?.size).toBe(0);
		} finally {
			globals.CSS = previous.CSS;
			globals.Highlight = previous.Highlight;
		}
	});

	it("includes the @mantine/tiptap label keys in the default labels", () => {
		expect(DEFAULT_LABELS.tableInsertLabel(3, 2)).toBe("Insert 3 × 2 table");
		expect(DEFAULT_LABELS.imageUploadControlLabel).toBe("Upload image");
	});

	it("applies a color from a color control", async () => {
		const { editor } = renderEditor(<RichTextEditor.Color color="#F03E3E" />);
		await fillAndSelect(editor, "Red");

		await userEvent.click(
			screen.getByRole("button", { name: "Set text color #F03E3E" }),
		);

		expect(contentElement().querySelector("span")).toHaveStyle({
			color: "#F03E3E",
		});
	});

	it("keeps text color when switching to the source code and back", async () => {
		const { editor } = renderEditor(<RichTextEditor.SourceCode />);
		await updateEditor(editor, () => {
			const text = $createTextNode("Red")
				.setStyle("color: red;")
				.toggleFormat("bold")
				.toggleFormat("underline");
			$getRoot()
				.clear()
				.append($createParagraphNode().append($createTextNode("Plain "), text));
		});
		const readText = () =>
			editor.getEditorState().read(() =>
				$getRoot()
					.getAllTextNodes()
					.map((node) => node.exportJSON()),
			);
		const before = readText();

		const toggle = screen.getByRole("button", {
			name: "Switch between text/source code",
		});
		await userEvent.click(toggle);
		// Focus keeps Lexical from measuring the caret, which jsdom does not support.
		await userEvent.click(
			screen.getByRole("textbox", { name: "HTML source code" }),
		);
		await userEvent.click(toggle);

		expect(before).toHaveLength(2);
		expect(readText()).toEqual(before);
	});

	it("imports only inline text colors from HTML", () => {
		const { editor } = renderEditor(null);

		importHtml(
			editor,
			'<p style="color: blue">a<span style="color: red">b<strong>c</strong></span></p><pre><span style="color: red">d</span></pre>',
		);

		expect(
			editor.getEditorState().read(() =>
				$getRoot()
					.getAllTextNodes()
					.map((node) => [node.getTextContent(), node.getStyle()]),
			),
		).toEqual([
			["a", ""],
			["b", "color: red;"],
			["c", "color: red;"],
			["d", ""],
		]);
	});

	it("lets a custom HTML import override the text color import", () => {
		const { editor } = renderEditor(null, {
			options: {
				html: {
					import: {
						"#text": () => ({
							conversion: () => ({ node: $createTextNode("custom") }),
							priority: 1,
						}),
					},
				},
			},
		});

		importHtml(editor, '<p><span style="color: red">b</span></p>');

		expect(readShape(editor)).toEqual([["paragraph", ["custom"]]]);
	});

	it("applies attributes to the Styles API selectors", () => {
		const { container } = renderEditor(<RichTextEditor.Bold />, {
			attributes: {
				root: { "data-root": "yes" },
				control: { "data-control": "yes" },
			},
		});

		const root = container.querySelector(".mantine-RichTextEditor-root");
		expect(root).toHaveAttribute("data-root", "yes");
		expect(root).not.toHaveAttribute("attributes");
		expect(screen.getByRole("button", { name: "Bold" })).toHaveAttribute(
			"data-control",
			"yes",
		);
	});

	it("disables controls when the editor is not editable", () => {
		renderEditor(<RichTextEditor.Bold />, {
			options: { editable: false },
		});

		expect(screen.getByRole("button", { name: "Bold" })).toBeDisabled();
	});

	it("creates custom controls with createControl", async () => {
		const operation = jest.fn();
		const Custom = createControl({
			label: "boldControlLabel",
			icon: () => null,
			isActive: () => true,
			operation,
		});

		renderEditor(<Custom />);
		const button = screen.getByRole("button", { name: "Bold" });

		expect(button).toHaveAttribute("aria-pressed", "true");
		await userEvent.click(button);
		expect(operation).toHaveBeenCalledTimes(1);
	});

	it("uses plain text as the label of a custom control", () => {
		const Custom = createControl({
			label: "Insert star",
			icon: () => null,
			operation: () => {},
		});

		renderEditor(<Custom />);

		expect(
			screen.getByRole("button", { name: "Insert star" }),
		).toBeInTheDocument();
	});

	it("sets data-sticky and offset on a sticky toolbar", () => {
		render(
			<RichTextEditor editor={createTestEditor()}>
				<RichTextEditor.Toolbar
					sticky
					stickyOffset={60}
					data-testid="toolbar"
				/>
			</RichTextEditor>,
		);

		const toolbar = screen.getByTestId("toolbar");
		expect(toolbar).toHaveAttribute("data-sticky");
		expect(toolbar.style.getPropertyValue("--rte-sticky-offset")).toBe(
			"calc(3.75rem * var(--mantine-scale))",
		);
	});

	it("inserts the URL as a link when the selection is collapsed", async () => {
		const { editor } = renderEditor(<RichTextEditor.Link />);

		await updateEditor(editor, () => {
			const text = $createTextNode("Hello world");
			$getRoot().clear().append($createParagraphNode().append(text));
			text.select(5, 5);
		});

		await userEvent.click(screen.getByRole("button", { name: "Link" }));
		await userEvent.type(
			screen.getByRole("textbox", { name: "Enter URL" }),
			"https://mantine.dev",
		);
		await userEvent.click(screen.getByRole("button", { name: "Save" }));

		const links = contentElement().querySelectorAll("a");
		expect(links).toHaveLength(1);
		expect(links[0]).toHaveTextContent(/^https:\/\/mantine\.dev$/);
		expect(contentElement()).toHaveTextContent(
			"Hellohttps://mantine.dev world",
		);
	});

	it("resets control state when the selection is not a text range", async () => {
		const { editor } = renderEditor(<RichTextEditor.Bold />);
		await fillAndSelect(editor, "Hello");

		const button = screen.getByRole("button", { name: "Bold" });
		await userEvent.click(button);
		expect(button).toHaveAttribute("aria-pressed", "true");

		await updateEditor(editor, () => {
			const selection = $createNodeSelection();
			selection.add($getRoot().getFirstChildOrThrow().getKey());
			$setSelection(selection);
		});

		expect(button).toHaveAttribute("aria-pressed", "false");
	});

	it("removes an autolink with the unlink control", async () => {
		const { editor } = renderEditor(<RichTextEditor.Unlink />);

		await updateEditor(editor, () => {
			const text = $createTextNode("https://mantine.dev");
			const link = $createAutoLinkNode("https://mantine.dev").append(text);
			$getRoot().clear().append($createParagraphNode().append(link));
			text.select(2, 2);
		});

		const unlink = screen.getByRole("button", { name: "Remove link" });
		expect(unlink).not.toBeDisabled();

		await userEvent.click(unlink);

		expect(contentElement().querySelector("a")).toBeNull();
		expect(unlink).toBeDisabled();
	});

	it("disables undo when history is left out", async () => {
		const { editor } = renderEditor(<RichTextEditor.Undo />, {
			options: { extensions: [starterKit({ history: false })] },
		});
		await fillAndSelect(editor, "Hello");
		await fillAndSelect(editor, "Hello again");

		expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();
	});

	it("closes the link editor when popoverProps has onChange", async () => {
		const onChange = jest.fn();
		renderEditor(<RichTextEditor.Link popoverProps={{ onChange }} />);

		await userEvent.click(screen.getByRole("button", { name: "Link" }));
		expect(
			screen.getByRole("textbox", { name: "Enter URL" }),
		).toBeInTheDocument();

		await userEvent.keyboard("{Escape}");

		expect(onChange).toHaveBeenCalledWith(false);
		expect(screen.queryByRole("textbox", { name: "Enter URL" })).toBeNull();
	});

	it("inserts a table from the table insert grid", async () => {
		const { editor } = renderEditor(<RichTextEditor.TableInsert />);
		await fillAndSelect(editor, "Hello");

		await userEvent.click(screen.getByRole("button", { name: "Insert table" }));

		const cell = screen.getByRole("button", { name: "Insert 3 × 2 table" });
		await userEvent.hover(cell);
		expect(cell).toHaveAttribute("data-active");
		expect(screen.getByText("Insert 3 × 2 table")).toBeInTheDocument();

		await userEvent.click(cell);

		expect(tableShape()).toEqual([3, 3]);
		expect(contentElement().querySelectorAll("tr:first-child th")).toHaveLength(
			3,
		);
		expect(contentElement().querySelectorAll("tr:last-child th")).toHaveLength(
			0,
		);
		expect(screen.getByRole("button", { name: "Insert table" })).toBeDisabled();
	});

	it("selects the table size with arrow keys", async () => {
		const { editor } = renderEditor(
			<RichTextEditor.TableInsert withHeaderRow={false} maxColumns={4} />,
		);
		await fillAndSelect(editor, "Hello");

		await userEvent.click(screen.getByRole("button", { name: "Insert table" }));
		expect(
			screen.getByRole("button", { name: "Insert 1 × 1 table" }),
		).toHaveFocus();

		await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowDown}");
		expect(
			screen.getByRole("button", { name: "Insert 3 × 2 table" }),
		).toHaveFocus();

		await userEvent.keyboard("{Enter}");

		expect(tableShape()).toEqual([3, 3]);
		expect(contentElement().querySelector("th")).toBeNull();
	});

	it("adds and deletes table rows and columns", async () => {
		const { editor } = renderEditor(
			<>
				<RichTextEditor.TableRowBefore />
				<RichTextEditor.TableRowAfter />
				<RichTextEditor.TableRowDelete />
				<RichTextEditor.TableColumnBefore />
				<RichTextEditor.TableColumnAfter />
				<RichTextEditor.TableColumnDelete />
			</>,
		);
		await fillTable(editor, 2, 2);

		await userEvent.click(
			screen.getByRole("button", { name: "Add row after" }),
		);
		await userEvent.click(
			screen.getByRole("button", { name: "Add row before" }),
		);
		expect(tableShape()).toEqual([2, 2, 2, 2]);

		await userEvent.click(screen.getByRole("button", { name: "Delete row" }));
		expect(tableShape()).toEqual([2, 2, 2]);

		await userEvent.click(
			screen.getByRole("button", { name: "Add column after" }),
		);
		await userEvent.click(
			screen.getByRole("button", { name: "Add column before" }),
		);
		expect(tableShape()).toEqual([4, 4, 4]);

		await userEvent.click(
			screen.getByRole("button", { name: "Delete column" }),
		);
		expect(tableShape()).toEqual([3, 3, 3]);
	});

	it("toggles the header row and column and deletes the table", async () => {
		const { editor } = renderEditor(
			<>
				<RichTextEditor.TableToggleHeaderRow />
				<RichTextEditor.TableToggleHeaderColumn />
				<RichTextEditor.TableDelete />
			</>,
		);
		await fillTable(editor, 2, 2);

		const toggleRow = screen.getByRole("button", {
			name: "Toggle header row",
		});
		await userEvent.click(toggleRow);
		expect(contentElement().querySelectorAll("tr:first-child th")).toHaveLength(
			2,
		);
		expect(contentElement().querySelectorAll("th")).toHaveLength(2);

		await userEvent.click(
			screen.getByRole("button", { name: "Toggle header column" }),
		);
		expect(contentElement().querySelectorAll("th")).toHaveLength(3);

		await userEvent.click(toggleRow);
		expect(contentElement().querySelectorAll("tr:first-child th")).toHaveLength(
			1,
		);

		await userEvent.click(screen.getByRole("button", { name: "Delete table" }));
		expect(contentElement().querySelector("table")).toBeNull();
		expect(screen.getByRole("button", { name: "Delete table" })).toBeDisabled();
	});

	it("merges and splits table cells", async () => {
		const { editor } = renderEditor(
			<>
				<RichTextEditor.TableMergeCells />
				<RichTextEditor.TableSplitCell />
			</>,
		);
		const merge = screen.getByRole("button", { name: "Merge cells" });
		const split = screen.getByRole("button", { name: "Split cell" });

		await fillTable(editor, 2, 2);
		expect(merge).toBeDisabled();
		expect(split).toBeDisabled();

		await updateEditor(editor, () => {
			const [first, second] = $tableCells();
			const table = $getRoot().getChildren().find($isTableNode);

			if (!first || !second || !table) {
				throw new Error("Table was not created");
			}

			$setSelection($createTableSelectionFrom(table, first, second));
		});

		expect(merge).not.toBeDisabled();
		await userEvent.click(merge);

		expect(tableShape()).toEqual([1, 2]);
		expect(contentElement().querySelector("td")).toHaveAttribute(
			"colspan",
			"2",
		);
		expect(merge).toBeDisabled();
		expect(split).not.toBeDisabled();

		await userEvent.click(split);

		expect(tableShape()).toEqual([2, 2]);
		expect(split).toBeDisabled();
	});

	it("inserts a table at the end when the editor was never focused", async () => {
		const { editor } = renderEditor(<RichTextEditor.TableInsert />);
		await updateEditor(editor, () => {
			$getRoot().clear().append($paragraph("Hello"));
			$setSelection(null);
		});

		await userEvent.click(screen.getByRole("button", { name: "Insert table" }));
		await userEvent.click(
			screen.getByRole("button", { name: "Insert 3 × 2 table" }),
		);

		expect(tableShape()).toEqual([3, 3]);
		expect(readShape(editor).map(([type]) => type)).toEqual([
			"paragraph",
			"table",
			"paragraph",
		]);
	});

	it("handles a cleared document with the caret on the root", async () => {
		const { editor } = renderEditor(
			<>
				<RichTextEditor.Bold />
				<RichTextEditor.ClearFormatting />
			</>,
		);
		await fillAndCollapse(editor, "Hello");
		await updateEditor(editor, () => {
			$getRoot().clear();
		});

		expect(screen.getByRole("button", { name: "Bold" })).toBeEnabled();
		await userEvent.click(
			screen.getByRole("button", {
				name: DEFAULT_LABELS.clearFormattingControlLabel,
			}),
		);
		expect(readText(editor)).toBe("");
	});

	it("disables table controls outside a table and in source code mode", async () => {
		const { editor } = renderEditor(
			<>
				<RichTextEditor.TableInsert />
				<RichTextEditor.TableRowAfter />
				<RichTextEditor.TableDelete />
				<RichTextEditor.SourceCode />
			</>,
		);
		const insert = screen.getByRole("button", { name: "Insert table" });
		const rowAfter = screen.getByRole("button", { name: "Add row after" });
		const deleteTable = screen.getByRole("button", { name: "Delete table" });

		await fillAndSelect(editor, "Hello");
		expect(insert).not.toBeDisabled();
		expect(rowAfter).toBeDisabled();
		expect(deleteTable).toBeDisabled();

		await fillTable(editor, 2, 2);
		expect(insert).toBeDisabled();
		expect(rowAfter).not.toBeDisabled();
		expect(deleteTable).not.toBeDisabled();

		await userEvent.click(
			screen.getByRole("button", { name: "Switch between text/source code" }),
		);
		expect(insert).toBeDisabled();
		expect(rowAfter).toBeDisabled();
		expect(deleteTable).toBeDisabled();
	});

	it("wraps the selected blocks in a details block and unwraps it", async () => {
		const { editor } = renderEditor(<RichTextEditor.Details />);
		const control = screen.getByRole("button", {
			name: "Toggle collapsible section",
		});

		await updateEditor(editor, () => {
			const first = $paragraph("One");
			const second = $paragraph("Two");
			$getRoot().clear().append(first, second);
			first.select(0, 0);
			const selection = $getSelection();

			if ($isRangeSelection(selection)) {
				selection.focus.set(second.getFirstChildOrThrow().getKey(), 3, "text");
			}
		});
		expect(control).toHaveAttribute("aria-pressed", "false");

		await userEvent.click(control);
		expect(readShape(editor)).toEqual([
			[
				"details",
				[
					["details-summary", []],
					[
						"details-content",
						[
							["paragraph", ["One"]],
							["paragraph", ["Two"]],
						],
					],
				],
			],
		]);
		expect(control).toHaveAttribute("aria-pressed", "true");
		expect(
			contentElement().querySelector("[data-type='details']"),
		).toHaveAttribute("data-open");

		await updateEditor(editor, () => {
			const summary = $firstDetailsSummary();
			summary.append($createTextNode("Title"));
			summary.selectEnd();
		});

		await userEvent.click(control);
		expect(readShape(editor)).toEqual([
			["paragraph", ["Title"]],
			["paragraph", ["One"]],
			["paragraph", ["Two"]],
		]);
		expect(control).toHaveAttribute("aria-pressed", "false");
	});

	it("is active only while the selection is inside a details block", async () => {
		const { editor } = renderEditor(<RichTextEditor.Details />);
		const control = screen.getByRole("button", {
			name: "Toggle collapsible section",
		});

		await fillDetails(editor, ($content) => $content.selectEnd());
		expect(control).toHaveAttribute("aria-pressed", "true");

		await updateEditor(editor, () => $getRoot().selectEnd());
		expect(control).toHaveAttribute("aria-pressed", "false");
	});

	it("disables the details control in source code mode", async () => {
		renderEditor(
			<>
				<RichTextEditor.Details />
				<RichTextEditor.SourceCode />
			</>,
		);
		const control = screen.getByRole("button", {
			name: "Toggle collapsible section",
		});
		expect(control).not.toBeDisabled();

		await userEvent.click(
			screen.getByRole("button", { name: "Switch between text/source code" }),
		);
		expect(control).toBeDisabled();
	});

	it("round trips details blocks through JSON", async () => {
		const { editor } = renderEditor(null);
		await fillDetails(editor, undefined, false);

		const json = editor.getEditorState().toJSON();
		const [details] = json.root.children as unknown as Record<
			string,
			unknown
		>[];
		expect(details).toMatchObject({
			type: "details",
			open: false,
			children: [
				{ type: "details-summary", children: [{ text: "Summary" }] },
				{
					type: "details-content",
					children: [{ type: "paragraph", children: [{ text: "Body" }] }],
				},
			],
		});

		const shape = readShape(editor);

		await act(async () => {
			editor.update(() => $getRoot().clear(), { discrete: true });
			editor.setEditorState(editor.parseEditorState(json));
		});
		expect(readShape(editor)).toEqual(shape);
		expect(editor.getEditorState().read(() => $firstDetails().getOpen())).toBe(
			false,
		);
	});

	it("round trips details blocks through HTML in the @mantine/tiptap shape", async () => {
		const { editor } = renderEditor(null);
		await fillDetails(editor);

		const html = editor
			.getEditorState()
			.read(() => $generateHtmlFromNodes(editor, null));
		expect(html).toMatch(
			/^<details open=""><summary><span[^>]*>Summary<\/span><\/summary><div data-type="detailsContent"><p[^>]*><span[^>]*>Body<\/span><\/p><\/div><\/details>/,
		);

		const shape = readShape(editor);
		importHtml(editor, html);
		expect(readShape(editor)).toEqual(shape);

		importHtml(
			editor,
			'<details><summary>Title</summary><div data-type="detailsContent"><p>Text</p></div></details>',
		);
		expect(readShape(editor)).toEqual([
			[
				"details",
				[
					["details-summary", ["Title"]],
					["details-content", [["paragraph", ["Text"]]]],
				],
			],
		]);
		expect(editor.getEditorState().read(() => $firstDetails().getOpen())).toBe(
			false,
		);

		importHtml(editor, "<details open><summary>Title</summary>Loose</details>");
		expect(readShape(editor)).toEqual([
			[
				"details",
				[
					["details-summary", ["Title"]],
					["details-content", [["paragraph", ["Loose"]]]],
				],
			],
		]);
	});

	it("keeps the details structure valid", async () => {
		const { editor } = renderEditor(null);

		await updateEditor(editor, () => {
			const withoutSummary = $createDetailsNode(true).append(
				$createDetailsContentNode().append($paragraph("Orphan content")),
			);
			const strayContent = $createDetailsContentNode().append(
				$paragraph("Stray content"),
			);
			const straySummary = $createDetailsSummaryNode().append(
				$createTextNode("Stray summary"),
			);
			const emptyContent = $createDetailsNode(true).append(
				$createDetailsSummaryNode().append($createTextNode("Empty")),
				$createDetailsContentNode(),
			);
			$getRoot()
				.clear()
				.append(withoutSummary, strayContent, straySummary, emptyContent);
		});

		expect(readShape(editor)).toEqual([
			["paragraph", ["Orphan content"]],
			["paragraph", ["Stray content"]],
			["paragraph", ["Stray summary"]],
			[
				"details",
				[
					["details-summary", ["Empty"]],
					["details-content", [["paragraph", []]]],
				],
			],
		]);
	});

	it("keeps the summary when a block control is applied to it", async () => {
		const { editor } = renderEditor(<RichTextEditor.H2 />);
		await fillDetails(editor, (_content, summary) => summary.selectEnd());

		await userEvent.click(screen.getByRole("button", { name: "Heading 2" }));
		expect(readShape(editor)).toEqual([
			[
				"details",
				[
					["details-summary", ["Summary"]],
					["details-content", [["paragraph", ["Body"]]]],
				],
			],
			["paragraph", []],
		]);
	});

	it("opens a closed details block and moves into the content on Enter in the summary", async () => {
		const { editor } = renderEditor(null);
		await fillDetails(
			editor,
			(_content, summary) => summary.selectEnd(),
			false,
		);

		await updateEditor(editor, () => {
			editor.dispatchCommand(INSERT_PARAGRAPH_COMMAND, undefined);
		});

		editor.getEditorState().read(() => {
			const details = $firstDetails();
			const selection = $getSelection();
			expect(details.getOpen()).toBe(true);
			expect($isRangeSelection(selection)).toBe(true);
			expect(
				$isRangeSelection(selection) &&
					$isDetailsContentNode(
						selection.anchor.getNode().getTopLevelElement()?.getParent(),
					),
			).toBe(true);
		});
		expect(readShape(editor)[0]).toEqual([
			"details",
			[
				["details-summary", ["Summary"]],
				["details-content", [["paragraph", ["Body"]]]],
			],
		]);
	});

	it("unwraps the details block on Backspace at the start of the summary", async () => {
		const { editor } = renderEditor(null);
		await fillDetails(editor, (_content, summary) => summary.selectStart());

		await updateEditor(editor, () => {
			editor.dispatchCommand(DELETE_CHARACTER_COMMAND, true);
		});

		expect(readShape(editor)).toEqual([
			["paragraph", ["Summary"]],
			["paragraph", ["Body"]],
			["paragraph", []],
		]);
	});

	it("moves to the summary on Backspace at the start of the content", async () => {
		const { editor } = renderEditor(null);
		await fillDetails(editor, ($content) => $content.selectStart());
		const shape = readShape(editor);

		await updateEditor(editor, () => {
			editor.dispatchCommand(DELETE_CHARACTER_COMMAND, true);
		});

		expect(readShape(editor)).toEqual(shape);
		editor.getEditorState().read(() => {
			const selection = $getSelection();
			expect(
				$isRangeSelection(selection) &&
					$isDetailsSummaryNode(selection.anchor.getNode().getParent()),
			).toBe(true);
		});
	});

	it("adds a paragraph when leaving a details block at the edge of the document", async () => {
		const range = Range.prototype as Partial<Range>;
		range.getBoundingClientRect = () => document.body.getBoundingClientRect();
		const { editor } = renderEditor(null);

		await updateEditor(editor, () => {
			const details = $createDetailsNode(true).append(
				$createDetailsSummaryNode().append($createTextNode("Summary")),
				$createDetailsContentNode().append($paragraph("Body")),
			);
			$getRoot().clear().append(details);
			details.selectEnd();
		});

		await act(async () => {
			editor.dispatchCommand(
				KEY_ARROW_DOWN_COMMAND,
				new KeyboardEvent("keydown", { key: "ArrowDown" }),
			);
		});
		expect(readShape(editor).map(([type]) => type)).toEqual([
			"details",
			"paragraph",
		]);

		await updateEditor(editor, () => $firstDetailsSummary().selectStart());
		await act(async () => {
			editor.dispatchCommand(
				KEY_ARROW_UP_COMMAND,
				new KeyboardEvent("keydown", { key: "ArrowUp" }),
			);
		});
		expect(readShape(editor).map(([type]) => type)).toEqual([
			"paragraph",
			"details",
			"paragraph",
		]);
		delete range.getBoundingClientRect;
	});

	it("toggles the details block from the summary marker and keeps the selection visible", async () => {
		const { editor } = renderEditor(null);
		await fillDetails(editor, ($content) => $content.selectEnd());

		const details = contentElement().querySelector("[data-type='details']");
		const content = details?.querySelector("[data-type='detailsContent']");
		const toggle = details?.querySelector<HTMLElement>("[data-details-toggle]");

		if (!toggle) {
			throw new Error("Details toggle was not rendered");
		}

		expect(toggle).toHaveAttribute("contenteditable", "false");
		expect(details).toHaveAttribute("data-open");
		expect(content).not.toHaveAttribute("hidden");

		await userEvent.click(toggle);
		expect(details).not.toHaveAttribute("data-open");
		expect(content).toHaveAttribute("hidden", "until-found");
		editor.getEditorState().read(() => {
			const selection = $getSelection();
			expect(
				$isRangeSelection(selection) &&
					$isDetailsSummaryNode(selection.anchor.getNode().getParent()),
			).toBe(true);
		});

		await userEvent.click(toggle);
		expect(details).toHaveAttribute("data-open");
		expect(content).not.toHaveAttribute("hidden");
	});

	describe("image upload", () => {
		const originalUrl = {
			createObjectURL: URL.createObjectURL,
			revokeObjectURL: URL.revokeObjectURL,
		};

		beforeAll(() => {
			for (const name of ["DragEvent", "ClipboardEvent"]) {
				if (!(name in globalThis)) {
					Object.assign(globalThis, { [name]: class extends Event {} });
				}
			}
		});

		beforeEach(() => {
			Object.assign(URL, {
				createObjectURL: jest.fn(() => "blob:preview"),
				revokeObjectURL: jest.fn(),
			});
		});

		afterEach(() => {
			Object.assign(URL, originalUrl);
			jest.useRealTimers();
		});

		it("disables the image upload control without onImageUpload and in source code mode", async () => {
			const { unmount } = renderEditor(<RichTextEditor.ImageUpload />);
			expect(
				screen.getByRole("button", { name: "Upload image" }),
			).toBeDisabled();
			unmount();

			renderImageEditor(
				<>
					<RichTextEditor.ImageUpload />
					<RichTextEditor.SourceCode />
				</>,
				{ onImageUpload: async () => "/uploaded.png" },
			);
			const control = screen.getByRole("button", { name: "Upload image" });
			expect(control).not.toBeDisabled();

			await userEvent.click(
				screen.getByRole("button", { name: "Switch between text/source code" }),
			);
			expect(control).toBeDisabled();
		});

		it("opens the file picker and passes the accept prop to it", async () => {
			const { container } = renderImageEditor(
				<RichTextEditor.ImageUpload accept="image/png" />,
				{ onImageUpload: async () => "/uploaded.png" },
			);
			const input = fileInput(container);
			const click = jest.spyOn(input, "click");

			await userEvent.click(
				screen.getByRole("button", { name: "Upload image" }),
			);
			expect(click).toHaveBeenCalled();
			expect(input).toHaveAttribute("accept", "image/png");
			expect(input).not.toHaveAttribute("multiple");
		});

		it("shows a placeholder while uploading and inserts the uploaded image", async () => {
			const upload = deferred<string>();
			const onImageUpload = jest.fn(() => upload.promise);
			const { editor, container } = renderImageEditor(
				<RichTextEditor.ImageUpload />,
				{ onImageUpload },
			);
			await fillAndCollapse(editor, "Hello");

			const file = imageFile();
			await userEvent.upload(fileInput(container), file);
			expect(onImageUpload).toHaveBeenCalledWith(file);

			const placeholder = contentElement().querySelector("[data-uploading]");
			expect(placeholder?.querySelector("img")).toHaveAttribute(
				"src",
				"blob:preview",
			);
			expect(serializedImages(editor)).toEqual([
				expect.objectContaining({ type: "image", src: "" }),
			]);
			expect(readHtml(editor)).not.toContain("<img");

			await act(async () => upload.resolve("/uploaded.png"));

			expect(contentElement().querySelector("[data-uploading]")).toBeNull();
			expect(contentElement().querySelector("img")).toHaveAttribute(
				"src",
				"/uploaded.png",
			);
			expect(serializedImages(editor)).toEqual([
				expect.objectContaining({
					type: "image",
					src: "/uploaded.png",
					alt: null,
					title: null,
				}),
			]);
			expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
			expect(readText(editor)).toBe("Hello");
		});

		it("settles a placeholder that is deleted during the upload and restored by undo", async () => {
			const upload = deferred<string>();
			const { editor } = renderImageEditor(null, {
				onImageUpload: () => upload.promise,
			});
			await fillAndCollapse(editor, "Hello");
			await act(async () => {
				editor.dispatchCommand(UPLOAD_IMAGES_COMMAND, [imageFile()]);
			});
			await updateEditor(editor, () => {
				const paragraph = $createParagraphNode();
				$getRoot().clear().append(paragraph);
				paragraph.select();
			});
			expect(serializedImages(editor)).toEqual([]);
			await act(async () => upload.resolve("/uploaded.png"));
			await act(async () => {
				editor.dispatchCommand(UNDO_COMMAND, undefined);
			});

			expect(serializedImages(editor)).toEqual([
				expect.objectContaining({ src: "/uploaded.png" }),
			]);
		});

		it("settles a placeholder when undo restores its uploading state", async () => {
			const upload = deferred<string>();
			const { editor } = renderImageEditor(null, {
				onImageUpload: () => upload.promise,
			});
			await fillAndCollapse(editor, "Hello");
			await act(async () => {
				editor.dispatchCommand(UPLOAD_IMAGES_COMMAND, [imageFile()]);
			});
			await updateEditor(editor, () => {
				$getRoot().append($paragraph("More"));
			});
			await act(async () => upload.resolve("/uploaded.png"));

			for (const command of [UNDO_COMMAND, REDO_COMMAND]) {
				await act(async () => {
					editor.dispatchCommand(command, undefined);
				});
				expect(readText(editor).includes("More")).toBe(
					command === REDO_COMMAND,
				);
				expect(serializedImages(editor)).toEqual([
					expect.objectContaining({ src: "/uploaded.png" }),
				]);
				expect(contentElement().querySelector("[data-uploading]")).toBeNull();
			}
		});

		it("removes a failed placeholder that undo restores after its removal", async () => {
			jest.useFakeTimers({ doNotFake: ["queueMicrotask", "nextTick"] });
			const { editor } = renderImageEditor(null, {
				onImageUpload: () => Promise.reject(new Error("Upload failed")),
			});
			await fillAndCollapse(editor, "Hello");
			await act(async () => {
				editor.dispatchCommand(UPLOAD_IMAGES_COMMAND, [imageFile()]);
			});
			await updateEditor(editor, () => {
				$getRoot().append($paragraph("More"));
			});
			await act(async () => {
				jest.advanceTimersByTime(3000);
			});
			await act(async () => {
				editor.dispatchCommand(UNDO_COMMAND, undefined);
			});

			expect(serializedImages(editor)).toEqual([]);
			expect(readText(editor)).toBe("Hello");
		});

		it("sets alt and title from an object upload result", async () => {
			const { editor } = renderImageEditor(null, {
				onImageUpload: async () => ({
					src: "/cat.png",
					alt: "A cat",
					title: "Cat",
				}),
			});
			await fillAndCollapse(editor, "Hello");

			await act(async () => {
				editor.dispatchCommand(UPLOAD_IMAGES_COMMAND, [imageFile()]);
			});

			expect(serializedImages(editor)).toEqual([
				expect.objectContaining({
					src: "/cat.png",
					alt: "A cat",
					title: "Cat",
				}),
			]);
			expect(readHtml(editor)).toContain(
				'<img src="/cat.png" alt="A cat" title="Cat">',
			);
		});

		it("marks a failed upload, calls onImageUploadError and removes the placeholder", async () => {
			jest.useFakeTimers({ doNotFake: ["queueMicrotask", "nextTick"] });
			const error = new Error("Upload failed");
			const onImageUploadError = jest.fn();
			const { editor } = renderImageEditor(null, {
				onImageUpload: () => Promise.reject(error),
				onImageUploadError,
			});
			await fillAndCollapse(editor, "Hello");

			const file = imageFile();
			await act(async () => {
				editor.dispatchCommand(UPLOAD_IMAGES_COMMAND, [file]);
			});

			expect(onImageUploadError).toHaveBeenCalledWith(file, error);
			expect(
				contentElement().querySelector("[data-upload-error]"),
			).not.toBeNull();
			expect(serializedImages(editor)).toEqual([
				expect.objectContaining({ src: "" }),
			]);
			expect(JSON.stringify(editor.getEditorState().toJSON())).not.toContain(
				"blob:",
			);
			expect(readHtml(editor)).not.toContain("<img");

			await act(async () => {
				jest.advanceTimersByTime(3000);
			});

			expect(serializedImages(editor)).toEqual([]);
			expect(contentElement().querySelector("img")).toBeNull();
			expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
		});

		it("uploads pasted image files and leaves other pastes alone", async () => {
			const onImageUpload = jest.fn(async () => "/pasted.png");
			const { editor } = renderImageEditor(null, { onImageUpload });
			await fillAndCollapse(editor, "Hello");

			const paste = (files: File[]) => {
				const event = pasteEvent(files);

				act(() => {
					editor.update(
						() => {
							editor.dispatchCommand(PASTE_COMMAND, event);
						},
						{ discrete: true },
					);
				});

				return event;
			};

			const text = new File(["text"], "notes.txt", { type: "text/plain" });
			paste([text]);
			await act(async () => {});
			expect(onImageUpload).not.toHaveBeenCalled();
			expect(serializedImages(editor)).toEqual([]);

			const file = imageFile();
			const event = paste([text, file]);
			expect(event.defaultPrevented).toBe(true);
			expect(onImageUpload).toHaveBeenCalledTimes(0);

			await act(async () => {});
			expect(onImageUpload).toHaveBeenCalledTimes(1);
			expect(onImageUpload).toHaveBeenCalledWith(file);
			expect(serializedImages(editor)).toEqual([
				expect.objectContaining({ src: "/pasted.png" }),
			]);
		});

		it("pastes HTML content instead of the image file next to it", async () => {
			const onImageUpload = jest.fn(async () => "/pasted.png");
			const { editor } = renderImageEditor(null, { onImageUpload });
			await fillAndCollapse(editor, "Hello");

			const paste = async (html: string) => {
				const event = Object.assign(pasteEvent([imageFile()]), {
					clipboardData: {
						files: [imageFile()],
						getData: (type: string) => (type === "text/html" ? html : ""),
						types: ["text/html", "Files"],
					},
				});
				await updateEditor(editor, () => {
					editor.dispatchCommand(PASTE_COMMAND, event);
				});
			};

			await paste("<table><tr><td>a</td><td>b</td></tr></table>");
			expect(onImageUpload).not.toHaveBeenCalled();
			expect(tableShape()).toEqual([2]);

			await paste('<img src="https://example.com/photo.png">');
			expect(onImageUpload).toHaveBeenCalledTimes(1);
		});

		it("disables the source code control while an image is uploading", async () => {
			const upload = deferred<string>();
			const { editor } = renderImageEditor(<RichTextEditor.SourceCode />, {
				onImageUpload: () => upload.promise,
			});
			await fillAndCollapse(editor, "Hello");
			await act(async () => {
				editor.dispatchCommand(UPLOAD_IMAGES_COMMAND, [imageFile()]);
			});

			const toggle = screen.getByRole("button", {
				name: DEFAULT_LABELS.sourceCodeControlLabel,
			});
			expect(toggle).toBeDisabled();

			await act(async () => upload.resolve("/photo.png"));
			expect(toggle).toBeEnabled();
		});

		it("does not upload pasted images without onImageUpload", async () => {
			const { editor } = renderEditor(null);
			await fillAndCollapse(editor, "Hello");

			act(() => {
				editor.update(
					() => {
						editor.dispatchCommand(PASTE_COMMAND, pasteEvent([imageFile()]));
					},
					{ discrete: true },
				);
			});

			await act(async () => {});
			expect(serializedImages(editor)).toEqual([]);
			expect(URL.createObjectURL).not.toHaveBeenCalled();
		});

		it("inserts an image with INSERT_IMAGE_COMMAND", async () => {
			const { editor } = renderEditor(null);
			await fillAndCollapse(editor, "Hello");

			await act(async () => {
				editor.dispatchCommand(INSERT_IMAGE_COMMAND, {
					src: "/inserted.png",
					alt: "Inserted",
				});
			});

			expect(serializedImages(editor)).toEqual([
				expect.objectContaining({ src: "/inserted.png", alt: "Inserted" }),
			]);
		});

		it("selects an image on click", async () => {
			const { editor } = renderEditor(null);
			await fillAndCollapse(editor, "Hello");
			await act(async () => {
				editor.dispatchCommand(INSERT_IMAGE_COMMAND, { src: "/a.png" });
			});

			const image = contentElement().querySelector("img");

			if (!image) {
				throw new Error("Image was not rendered");
			}

			await userEvent.click(image);
			expect(
				editor.getEditorState().read(() => {
					const selection = $getSelection();
					return $isNodeSelection(selection)
						? selection.getNodes().map((node) => node.getType())
						: [];
				}),
			).toEqual(["image"]);
			expect(image.parentElement).toHaveClass("imageSelected");
		});

		it("round trips images through JSON and HTML", async () => {
			const { editor } = renderEditor(null);

			await updateEditor(editor, () => {
				$getRoot()
					.clear()
					.append(
						$createParagraphNode().append(
							$createImageNode({
								src: "/photo.png",
								alt: "Photo",
								title: "A photo",
								width: 320,
								height: 200,
							}),
						),
					);
			});

			const json = editor.getEditorState().toJSON();
			expect(serializedImages(editor)).toEqual([
				{
					type: "image",
					version: 1,
					src: "/photo.png",
					alt: "Photo",
					title: "A photo",
					width: 320,
					height: 200,
				},
			]);

			await act(async () => {
				editor.update(() => $getRoot().clear(), { discrete: true });
				editor.setEditorState(editor.parseEditorState(json));
			});
			expect(editor.getEditorState().toJSON()).toEqual(json);

			const html = readHtml(editor);
			expect(html).toContain(
				'<img src="/photo.png" alt="Photo" title="A photo" width="320" height="200">',
			);

			importHtml(editor, html);
			expect(editor.getEditorState().toJSON()).toEqual(json);

			importHtml(editor, '<p>Text</p><img src="/tiptap.png" alt="Tiptap">');
			expect(serializedImages(editor)).toEqual([
				expect.objectContaining({ src: "/tiptap.png", alt: "Tiptap" }),
			]);
			expect(readShape(editor)).toEqual([
				["paragraph", ["Text"]],
				["paragraph", [""]],
			]);
		});
	});

	it("rejects URLs that fail validateUrl when nothing is selected", async () => {
		const { editor } = renderEditor(<RichTextEditor.Link />, {
			options: {
				extensions: [
					starterKit({
						link: { validateUrl: (url) => url.startsWith("https") },
					}),
				],
			},
		});
		await fillAndCollapse(editor, "Hello");

		await saveLink("http://example.com");
		expect(contentElement().querySelector("a")).toBeNull();

		await saveLink("https://example.com");
		expect(contentElement().querySelector("a")).toHaveAttribute(
			"href",
			"https://example.com",
		);
	});

	it("uses the configured link attributes in the link editor", async () => {
		const { editor } = renderEditor(<RichTextEditor.Link />, {
			options: {
				extensions: [
					starterKit({
						link: { attributes: { rel: "nofollow", target: "_blank" } },
					}),
				],
			},
		});
		await fillAndSelect(editor, "Hello");
		await saveLink("https://example.com");

		const link = contentElement().querySelector("a");
		expect(link).toHaveAttribute("rel", "nofollow");
		expect(link).toHaveAttribute("target", "_blank");
	});

	it("does not open the link editor when read only, disabled or in source code mode", async () => {
		const openFromEvent = () => {
			act(() => {
				window.dispatchEvent(new Event("edit-link"));
			});
			expect(
				screen.queryByRole("textbox", {
					name: DEFAULT_LABELS.linkEditorInputLabel,
				}),
			).not.toBeInTheDocument();
		};

		const { editor, unmount } = renderEditor(
			<>
				<RichTextEditor.Link />
				<RichTextEditor.SourceCode />
			</>,
		);
		act(() => editor.setEditable(false));
		openFromEvent();

		act(() => editor.setEditable(true));
		await toggleSourceCode();
		openFromEvent();
		unmount();

		renderEditor(<RichTextEditor.Link disabled />);
		openFromEvent();
	});

	it("disables list and horizontal rule controls in a details summary", async () => {
		const { editor } = renderEditor(
			<>
				<RichTextEditor.BulletList />
				<RichTextEditor.TaskList />
				<RichTextEditor.Hr />
			</>,
		);

		await fillDetails(editor, (_, summary) => summary.selectEnd());
		for (const button of screen.getAllByRole("button")) {
			expect(button).toBeDisabled();
		}

		await fillDetails(editor, (content) => content.selectEnd());
		for (const button of screen.getAllByRole("button")) {
			expect(button).toBeEnabled();
		}
	});

	it("keeps the document when the source code is not edited", async () => {
		const { editor } = renderEditor(<RichTextEditor.SourceCode />);
		await fillAndCollapse(editor, "Hello");
		const state = editor.getEditorState();

		await toggleSourceCode();
		await toggleSourceCode();
		expect(editor.getEditorState()).toBe(state);
	});

	it("makes the source read only with the editor and still allows closing it", async () => {
		const { editor } = renderEditor(<RichTextEditor.SourceCode />);
		await toggleSourceCode();
		act(() => editor.setEditable(false));
		expect(
			screen.getByRole("textbox", { name: "HTML source code" }),
		).toHaveAttribute("readonly");

		await toggleSourceCode();
		expect(
			screen.queryByRole("textbox", { name: "HTML source code" }),
		).not.toBeInTheDocument();
		expect(
			screen.getByRole("button", {
				name: DEFAULT_LABELS.sourceCodeControlLabel,
			}),
		).toBeDisabled();
	});

	it("applies block, color and clear formatting controls to selected cells", async () => {
		const { editor } = renderEditor(
			<>
				<RichTextEditor.H1 />
				<RichTextEditor.Bold />
				<RichTextEditor.Color color="red" />
				<RichTextEditor.ClearFormatting />
			</>,
		);
		await fillTable(editor, 2, 2, (cells) => {
			for (const cell of cells) {
				cell.clear().append($paragraph("Cell"));
			}

			const table = $getRoot().getChildren().find($isTableNode);
			const [first, second] = cells;

			if (table && first && second) {
				$setSelection($createTableSelectionFrom(table, first, second));
			}
		});

		const names = [
			DEFAULT_LABELS.boldControlLabel,
			DEFAULT_LABELS.h1ControlLabel,
			DEFAULT_LABELS.colorControlLabel("red"),
		];

		for (const name of names) {
			await userEvent.click(screen.getByRole("button", { name }));
			expect(screen.getByRole("button", { name })).toHaveAttribute(
				"aria-pressed",
				"true",
			);
		}

		expect(contentElement().querySelectorAll("h1")).toHaveLength(2);
		expect(readHtml(editor).match(/color: red/g)).toHaveLength(2);

		await userEvent.click(
			screen.getByRole("button", {
				name: DEFAULT_LABELS.clearFormattingControlLabel,
			}),
		);
		expect(contentElement().querySelector("h1, strong")).toBeNull();
		expect(readHtml(editor)).not.toContain("color: red");
	});

	it("keeps controls disabled by the editor when disabled is false", () => {
		renderEditor(
			<>
				<RichTextEditor.Undo disabled={false} />
				<RichTextEditor.Hr disabled={undefined} />
			</>,
			{ options: { extensions: [starterKit({ horizontalRule: false })] } },
		);

		for (const button of screen.getAllByRole("button")) {
			expect(button).toBeDisabled();
		}
	});

	it("throws when a control is rendered outside RichTextEditor", () => {
		const spy = jest.spyOn(console, "error").mockImplementation(() => {});
		expect(() => render(<RichTextEditor.Bold />)).toThrow(
			"RichTextEditor component was not found in the tree",
		);
		spy.mockRestore();
	});
});

function EditorOwner({
	onEditor,
	options,
	children,
}: {
	onEditor: (editor: LexicalEditorWithDispose) => void;
	options?: Partial<RichTextEditorOptions>;
	children?: React.ReactNode;
}) {
	const editor = useRichTextEditor({ extensions: [starterKit()], ...options });
	onEditor(editor);

	return (
		<RichTextEditor editor={editor}>
			<RichTextEditor.Bold />
			<RichTextEditor.Content data-testid="content" />
			{children}
		</RichTextEditor>
	);
}

async function waitForDisposal() {
	await act(async () => {
		await new Promise((resolve) => setTimeout(resolve, 5));
	});
}

describe("@mantine-bites/lexical/useRichTextEditor", () => {
	it("keeps the editor working in strict mode and disposes it on unmount", async () => {
		const disposed = jest.fn();
		const handleChange = jest.fn();
		const Tracked = defineExtension({
			name: "test/Tracked",
			register: () => disposed,
		});
		let editor = defaultProps.editor;

		const { unmount } = renderWithProvider(
			<StrictMode>
				<MantineProvider>
					<EditorOwner
						onEditor={(value) => {
							editor = value;
						}}
						options={{ extensions: [starterKit(), Tracked] }}
					>
						<OnChangePlugin onChange={handleChange} />
					</EditorOwner>
				</MantineProvider>
			</StrictMode>,
		);

		await waitForDisposal();
		expect(disposed).not.toHaveBeenCalled();

		await fillAndSelect(editor, "Hello");
		await userEvent.click(screen.getByRole("button", { name: "Bold" }));
		expect(contentElement().querySelector("strong")).toHaveTextContent("Hello");
		expect(handleChange).toHaveBeenCalled();

		unmount();
		await waitForDisposal();
		expect(disposed).toHaveBeenCalledTimes(1);
	});

	it("restores the content in a new editor when a hidden Activity is shown again", async () => {
		let editor = defaultProps.editor;
		const tree = (mode: "visible" | "hidden") => (
			<Activity mode={mode}>
				<EditorOwner
					onEditor={(value) => {
						editor = value;
					}}
				/>
			</Activity>
		);

		const { rerender } = renderWithProvider(tree("visible"), {
			wrapper: MantineProvider,
		});
		await fillAndSelect(editor, "Hello");
		const first = editor;

		rerender(tree("hidden"));
		await waitForDisposal();
		rerender(tree("visible"));
		await waitForDisposal();

		expect(editor).not.toBe(first);
		expect(contentElement()).toHaveTextContent("Hello");

		await fillAndSelect(editor, "Hello again");
		await userEvent.click(screen.getByRole("button", { name: "Bold" }));
		expect(contentElement().querySelector("strong")).toHaveTextContent(
			"Hello again",
		);
	});
});

describe("@mantine-bites/lexical/createRichTextEditor", () => {
	it("registers every node of RICH_TEXT_EDITOR_NODES with the starter kit", () => {
		const nodes = RICH_TEXT_EDITOR_NODES.filter(
			(node) => typeof node === "function",
		);

		expect(nodes).toHaveLength(RICH_TEXT_EDITOR_NODES.length);
		expect(createTestEditor().hasNodes(nodes)).toBe(true);
	});

	it("merges themes over the default theme without changing it", () => {
		const Themed = defineExtension({
			name: "test/Themed",
			theme: {
				table: "extension-table",
				list: { checklist: "extension-list" },
			},
		});
		const defaults = JSON.stringify(RICH_TEXT_EDITOR_THEME);
		const { theme } = createTestEditor({
			extensions: [starterKit(), Themed],
			theme: { link: "custom-link", text: { underline: "custom-underline" } },
		})._config;

		expect(theme.table).toBe("extension-table");
		expect(theme.list).toEqual({
			...RICH_TEXT_EDITOR_THEME.list,
			checklist: "extension-list",
		});
		expect(theme.link).toBe("custom-link");
		expect(theme.text).toEqual({
			...RICH_TEXT_EDITOR_THEME.text,
			underline: "custom-underline",
		});
		expect(JSON.stringify(RICH_TEXT_EDITOR_THEME)).toBe(defaults);
		expect(createTestEditor()._config.theme).toEqual(RICH_TEXT_EDITOR_THEME);
	});

	it("configures the link extension from the starter kit and from configExtension", async () => {
		const { editor } = renderEditor(null, {
			options: {
				extensions: [
					starterKit({
						link: { validateUrl: (url) => url.startsWith("https") },
					}),
					configExtension(LinkExtension, { attributes: { rel: "nofollow" } }),
				],
			},
		});
		await fillAndSelect(editor, "Hello");

		await act(async () => {
			editor.dispatchCommand(TOGGLE_LINK_COMMAND, "http://example.com");
		});
		expect(contentElement().querySelector("a")).toBeNull();

		await act(async () => {
			editor.dispatchCommand(TOGGLE_LINK_COMMAND, "https://example.com");
		});
		expect(contentElement().querySelector("a")).toHaveAttribute(
			"rel",
			"nofollow",
		);
	});

	it("disables the controls of extensions that are left out", async () => {
		const { editor } = renderEditor(
			<>
				<RichTextEditor.Bold />
				<RichTextEditor.H1 />
				<RichTextEditor.BulletList />
				<RichTextEditor.OrderedList />
				<RichTextEditor.TaskList />
				<RichTextEditor.Link />
				<RichTextEditor.Hr />
				<RichTextEditor.TableInsert />
				<RichTextEditor.CodeBlock />
				<RichTextEditor.Details />
				<RichTextEditor.ImageUpload />
			</>,
			{
				options: {
					extensions: [
						starterKit({
							code: false,
							details: false,
							horizontalRule: false,
							image: false,
							link: false,
							list: false,
							table: false,
						}),
					],
				},
			},
		);
		await fillAndSelect(editor, "Hello");

		const enabled = screen
			.getAllByRole("button")
			.filter((button) => !button.hasAttribute("disabled"))
			.map((button) => button.getAttribute("aria-label"));
		expect(enabled).toEqual([
			DEFAULT_LABELS.boldControlLabel,
			DEFAULT_LABELS.h1ControlLabel,
		]);
	});

	it("disables only task lists when taskList is left out", () => {
		renderEditor(
			<>
				<RichTextEditor.BulletList />
				<RichTextEditor.TaskList />
			</>,
			{ options: { extensions: [starterKit({ taskList: false })] } },
		);

		expect(
			screen.getByRole("button", {
				name: DEFAULT_LABELS.bulletListControlLabel,
			}),
		).not.toBeDisabled();
		expect(
			screen.getByRole("button", { name: DEFAULT_LABELS.tasksControlLabel }),
		).toBeDisabled();
	});

	it("keeps undo enabled when an editor with history is rendered again", async () => {
		const { editor, unmount } = renderEditor(<RichTextEditor.Undo />);
		await fillAndSelect(editor, "Hello");
		await fillAndSelect(editor, "Hello again");
		unmount();

		expect(
			getPeerDependencyFromEditor<typeof HistoryExtension>(
				editor,
				HistoryExtension.name,
			)?.output.canUndo.peek(),
		).toBe(true);
		renderEditor(<RichTextEditor.Undo />, { editor });
		expect(screen.getByRole("button", { name: "Undo" })).not.toBeDisabled();
	});

	it("updates a custom control when the selection enters a custom inline node", async () => {
		class MentionNode extends TextNode {
			$config() {
				return this.config("test-mention", { extends: TextNode });
			}
		}
		const Mention = defineExtension({
			name: "test/Mention",
			nodes: [MentionNode],
		});
		const MentionControl = createControl({
			label: "Mention",
			icon: () => null,
			isActive: () => {
				const selection = $getSelection();
				return (
					$isRangeSelection(selection) &&
					selection.anchor.getNode() instanceof MentionNode
				);
			},
			isDisabled: (_, editor) => !editor.hasNodes([MentionNode]),
			operation: () => {},
		});

		const { editor, unmount } = renderEditor(<MentionControl />, {
			options: { extensions: [starterKit(), Mention] },
		});
		const control = screen.getByRole("button", { name: "Mention" });

		await updateEditor(editor, () => {
			const paragraph = $paragraph("Hello ").append($create(MentionNode));
			$getRoot().clear().append(paragraph);
			(paragraph.getLastChild() as TextNode).setTextContent("@sam");
			paragraph.getFirstChild()?.selectStart();
		});
		expect(control).toHaveAttribute("aria-pressed", "false");

		await updateEditor(editor, () => {
			const paragraph = $getRoot().getFirstChild();

			if ($isElementNode(paragraph)) {
				(paragraph.getLastChild() as TextNode).select(2, 2);
			}
		});
		expect(control).toHaveAttribute("aria-pressed", "true");
		unmount();

		renderEditor(<MentionControl />);
		expect(screen.getByRole("button", { name: "Mention" })).toBeDisabled();
	});
});

function withEditor<P extends object>(Component: React.ComponentType<P>) {
	return function Wrapped(props: P) {
		const editor = useRichTextEditor({ extensions: [starterKit()] });

		return (
			<RichTextEditor editor={editor}>
				<Component {...props} />
			</RichTextEditor>
		);
	};
}

describe("@mantine-bites/lexical/RichTextEditorSlashMenu", () => {
	const { scrollIntoView } = Element.prototype;
	const { getBoundingClientRect } = Range.prototype;

	beforeAll(() => {
		Element.prototype.scrollIntoView = jest.fn();
		Range.prototype.getBoundingClientRect = () =>
			document.body.getBoundingClientRect();
	});

	afterAll(() => {
		Element.prototype.scrollIntoView = scrollIntoView;
		Range.prototype.getBoundingClientRect = getBoundingClientRect;
	});

	function renderSlashMenu(
		props?: RichTextEditorSlashMenuProps,
		options?: Partial<RichTextEditorOptions>,
	) {
		const editor = createTestEditor(options);
		render(
			<RichTextEditor editor={editor}>
				<RichTextEditor.Content data-testid="content" />
				<RichTextEditor.SlashMenu {...props} />
			</RichTextEditor>,
		);
		return editor;
	}

	async function pressKey(
		editor: LexicalEditor,
		command:
			| LexicalCommand<KeyboardEvent>
			| LexicalCommand<KeyboardEvent | null>,
		key: string,
	) {
		const event = new KeyboardEvent("keydown", { key, cancelable: true });
		await act(async () => {
			editor.dispatchCommand(
				command as LexicalCommand<KeyboardEvent | null>,
				event,
			);
		});
		return event;
	}

	async function typeText(editor: LexicalEditor, text: string) {
		await updateEditor(editor, () => {
			$getSelection()?.insertText(text);
		});
	}

	const optionNames = () =>
		screen.queryAllByRole("option").map((option) => option.textContent);

	const selectedOption = () =>
		screen.getByRole("option", { selected: true }).textContent;

	it("opens on a slash that starts a word and lists the available commands", async () => {
		const editor = renderSlashMenu();
		await fillAndCollapse(editor, "Hello /");

		expect(
			screen.getByRole("listbox", { name: DEFAULT_LABELS.slashMenuLabel }),
		).toBeInTheDocument();
		expect(optionNames()).toEqual([
			"Text",
			"Heading 1",
			"Heading 2",
			"Heading 3",
			"Bullet list",
			"Ordered list",
			"Task list",
			"Blockquote",
			"Code block",
			"Horizontal line",
			"Insert table",
			"Collapsible section",
		]);
	});

	it.each([
		"and/or",
		"/ ",
		"https://example.com",
		"/no such command",
	])("stays closed for %j", async (text) => {
		const editor = renderSlashMenu();
		await fillAndCollapse(editor, text);
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("stays closed after formatted text without a space, in code and in a details summary", async () => {
		const editor = renderSlashMenu();

		await updateEditor(editor, () => {
			const paragraph = $createParagraphNode().append(
				$createTextNode("and").toggleFormat("bold"),
				$createTextNode("/"),
			);
			$getRoot().clear().append(paragraph);
			paragraph.selectEnd();
		});
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

		await updateEditor(editor, () => {
			const code = $createCodeNode().append($createTextNode("/"));
			$getRoot().clear().append(code);
			code.selectEnd();
		});
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

		await updateEditor(editor, () => {
			const paragraph = $createParagraphNode().append(
				$createTextNode("/").toggleFormat("code"),
			);
			$getRoot().clear().append(paragraph);
			paragraph.selectEnd();
		});
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

		await fillDetails(editor, (_, summary) => {
			summary.clear().append($createTextNode("/"));
			summary.selectEnd();
		});
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("filters by label and keyword and applies the command on Enter", async () => {
		const editor = renderSlashMenu();
		await fillAndCollapse(editor, "Title /heading 2");
		expect(optionNames()).toEqual(["Heading 2"]);

		await fillAndCollapse(editor, "Title /h2");
		expect(optionNames()).toEqual(["Heading 2"]);

		const event = await pressKey(editor, KEY_ENTER_COMMAND, "Enter");
		expect(event.defaultPrevented).toBe(true);
		expect(readShape(editor)).toEqual([["heading", ["Title "]]]);
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("moves through the options with the arrow keys", async () => {
		const editor = renderSlashMenu();
		await fillAndCollapse(editor, "/");
		expect(selectedOption()).toBe("Text");

		await pressKey(editor, KEY_ARROW_UP_COMMAND, "ArrowUp");
		expect(selectedOption()).toBe("Collapsible section");

		await pressKey(editor, KEY_ARROW_DOWN_COMMAND, "ArrowDown");
		await pressKey(editor, KEY_ARROW_DOWN_COMMAND, "ArrowDown");
		expect(selectedOption()).toBe("Heading 1");
		expect(contentElement()).toHaveAttribute(
			"aria-activedescendant",
			screen.getByRole("option", { selected: true }).id,
		);
		expect(contentElement()).toHaveAttribute(
			"aria-controls",
			screen.getByRole("listbox").id,
		);

		await typeText(editor, "l");
		expect(selectedOption()).toBe(optionNames()[0]);
	});

	it.each([
		["bulletList", "list"],
		["orderedList", "list"],
		["taskList", "list"],
		["blockquote", "quote"],
		["codeBlock", "code"],
		["horizontalRule", "horizontalrule"],
		["table", "table"],
		["details", "details"],
	])("runs the %s command", async (id, type) => {
		const editor = renderSlashMenu({
			commands: DEFAULT_SLASH_COMMANDS.filter((command) => command.id === id),
		});
		await fillAndCollapse(editor, "/");
		await userEvent.click(screen.getByRole("option"));

		const [block] = editor.getEditorState().toJSON().root.children;
		expect(block?.type).toBe(type);
		expect(
			editor.getEditorState().read(() => $getRoot().getTextContent()),
		).not.toContain("/");
	});

	it("stays dismissed after Escape until a new slash is typed", async () => {
		const editor = renderSlashMenu();
		await fillAndCollapse(editor, "/");
		expect(contentElement()).toHaveAttribute("data-mantine-stop-propagation");

		await pressKey(editor, KEY_ESCAPE_COMMAND, "Escape");
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
		expect(contentElement()).not.toHaveAttribute("aria-activedescendant");
		expect(contentElement()).not.toHaveAttribute(
			"data-mantine-stop-propagation",
		);

		await typeText(editor, "h");
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

		await typeText(editor, " /");
		expect(screen.getByRole("listbox")).toBeInTheDocument();
	});

	it("closes when focus leaves the content", async () => {
		const editor = renderSlashMenu();
		await fillAndCollapse(editor, "/");
		act(() => contentElement().focus());

		fireEvent.mouseDown(screen.getByRole("listbox"));
		expect(screen.getByRole("listbox")).toBeInTheDocument();

		await userEvent.tab({ shift: true });
		expect(contentElement()).not.toHaveFocus();
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("stays open when the window loses focus", async () => {
		const editor = renderSlashMenu();
		await fillAndCollapse(editor, "/");
		act(() => contentElement().focus());
		fireEvent.blur(contentElement());

		expect(contentElement()).toHaveFocus();
		expect(screen.getByRole("listbox")).toBeInTheDocument();
	});

	it.each([
		["docs", "/table"],
		["docs ", "see /table"],
	])("stays closed in a link after %j", async (before, text) => {
		const editor = renderSlashMenu();
		await updateEditor(editor, () => {
			const link = $createLinkNode("https://example.com").append(
				$createTextNode(text),
			);
			$getRoot()
				.clear()
				.append($createParagraphNode().append($createTextNode(before), link));
			link.selectEnd();
		});
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it.each([
		["h1", "horizontalRule", "horizontalrule"],
		["h1", "table", "table"],
		["blockquote", "horizontalRule", "horizontalrule"],
		["blockquote", "table", "table"],
	])("replaces an empty %s with the %s command", async (block, id, type) => {
		const editor = renderSlashMenu({
			commands: DEFAULT_SLASH_COMMANDS.filter((command) =>
				[block, id].includes(command.id),
			),
		});
		await fillAndCollapse(editor, "/");
		await pressKey(editor, KEY_ENTER_COMMAND, "Enter");
		await typeText(editor, "/");
		await pressKey(editor, KEY_ARROW_DOWN_COMMAND, "ArrowDown");
		await pressKey(editor, KEY_ENTER_COMMAND, "Enter");

		const [first] = editor.getEditorState().toJSON().root.children;
		expect(first?.type).toBe(type);
	});

	it("does not open again when a command is undone", async () => {
		const editor = renderSlashMenu();
		await fillAndCollapse(editor, "/h1");
		await pressKey(editor, KEY_ENTER_COMMAND, "Enter");
		expect(readShape(editor)).toEqual([["heading", []]]);

		await act(async () => {
			editor.dispatchCommand(UNDO_COMMAND, undefined);
		});
		expect(readShape(editor)).toEqual([["paragraph", ["/h1"]]]);
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("leaves out commands whose extension is missing or that do not apply", async () => {
		const editor = renderSlashMenu(undefined, {
			extensions: [
				starterKit({
					list: false,
					details: false,
					image: { onImageUpload: async () => "/photo.png" },
				}),
			],
		});
		await fillTable(editor, 1, 1, ([cell]) => {
			const paragraph = $paragraph("/");
			cell?.clear().append(paragraph);
			paragraph.selectEnd();
		});

		expect(optionNames()).toEqual([
			"Text",
			"Heading 1",
			"Heading 2",
			"Heading 3",
			"Blockquote",
			"Code block",
			"Horizontal line",
			"Upload image",
		]);
	});

	it("uploads the image picked from the image command", async () => {
		const onImageUpload = jest.fn(async () => "/photo.png");
		const editor = renderSlashMenu(undefined, {
			extensions: [starterKit({ image: { onImageUpload } })],
		});
		const click = jest
			.spyOn(HTMLInputElement.prototype, "click")
			.mockImplementation(function (this: HTMLInputElement) {
				expect(this).toBeInTheDocument();
				Object.defineProperty(this, "files", { value: [imageFile()] });
				this.dispatchEvent(new Event("change"));
				expect(this).not.toBeInTheDocument();
			});

		await fillAndCollapse(editor, "/image");
		await pressKey(editor, KEY_ENTER_COMMAND, "Enter");
		click.mockRestore();

		expect(onImageUpload).toHaveBeenCalledTimes(1);
		expect(serializedImages(editor)).toMatchObject([{ src: "/photo.png" }]);
	});

	it("runs custom commands", async () => {
		const operation = jest.fn();
		const editor = renderSlashMenu({
			commands: [
				...DEFAULT_SLASH_COMMANDS,
				{ id: "date", label: "Today", keywords: ["date"], operation },
			],
		});
		await fillAndCollapse(editor, "/date");
		await pressKey(editor, KEY_TAB_COMMAND, "Tab");

		expect(operation).toHaveBeenCalledWith(
			editor,
			expect.objectContaining({ blockType: "paragraph" }),
		);
	});

	it("stays closed when the editor is read only", async () => {
		const editor = renderSlashMenu(undefined, { editable: false });
		await fillAndCollapse(editor, "/");
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});
});

describe("@mantine-bites/lexical/RichTextEditorToolbar", () => {
	tests.itSupportsSystemProps<
		RichTextEditorToolbarProps,
		RichTextEditorToolbarStylesNames
	>({
		component: withEditor(RichTextEditor.Toolbar),
		props: {},
		styleProps: true,
		children: true,
		mod: true,
		selector: '[role="toolbar"]',
		providerName: null,
	});
});

describe("@mantine-bites/lexical/RichTextEditorControlsGroup", () => {
	tests.itSupportsSystemProps<
		RichTextEditorControlsGroupProps,
		RichTextEditorControlsGroupStylesNames
	>({
		component: withEditor(RichTextEditor.ControlsGroup),
		props: {},
		styleProps: true,
		children: true,
		selector: '[role="group"]',
		providerName: null,
	});
});

describe("@mantine-bites/lexical/RichTextEditorControl", () => {
	tests.itSupportsSystemProps<
		RichTextEditorControlProps,
		RichTextEditorControlStylesNames
	>({
		component: withEditor(RichTextEditor.Control),
		props: {},
		styleProps: true,
		children: true,
		mod: true,
		selector: "button",
		providerName: null,
	});
});

describe("@mantine-bites/lexical/RichTextEditorContent", () => {
	tests.itSupportsSystemProps<
		RichTextEditorContentProps,
		RichTextEditorContentStylesNames
	>({
		component: withEditor(RichTextEditor.Content),
		props: {},
		styleProps: true,
		mod: true,
		selector: ".mantine-RichTextEditor-content",
		providerName: null,
	});
});
