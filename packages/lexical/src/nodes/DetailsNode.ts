import { $isBlockLevel } from "@lexical/html";
import { addClassNamesToElement } from "@lexical/utils";
import {
	$createParagraphNode,
	$findMatchingParent,
	$getDocument,
	$getNodeByKey,
	$getSelection,
	$isBlockElementNode,
	$isElementNode,
	$isRangeSelection,
	$isTextNode,
	type DOMConversionMap,
	type DOMConversionOutput,
	type DOMExportOutput,
	type EditorConfig,
	type ElementDOMSlot,
	ElementNode,
	type LexicalEditor,
	type LexicalNode,
	type LexicalParseJSON,
	type NodeKey,
	type ParagraphNode,
	type RangeSelection,
	type SerializedElementNode,
	type SerializedPartial,
	type Spread,
	setDOMUnmanaged,
} from "lexical";

export type SerializedDetailsNode = Spread<
	{ open: boolean },
	SerializedElementNode
>;

export type SerializedDetailsSummaryNode = SerializedElementNode;

export type SerializedDetailsContentNode = SerializedElementNode;

const TOGGLE_ATTRIBUTE = "data-details-toggle";

function $normalizeImportedDetailsChildren(children: LexicalNode[]) {
	let summary: DetailsSummaryNode | null = null;
	let content: DetailsContentNode | null = null;
	const rest: LexicalNode[] = [];

	for (const child of children) {
		if (summary === null && $isDetailsSummaryNode(child)) {
			summary = child;
		} else if (content === null && $isDetailsContentNode(child)) {
			content = child;
		} else if ($isDetailsContentNode(child)) {
			rest.push(...child.getChildren());
		} else {
			rest.push(child);
		}
	}

	summary ??= $createDetailsSummaryNode();
	content ??= $createDetailsContentNode();

	let paragraph: ParagraphNode | null = null;

	for (const node of rest) {
		if ($isBlockLevel(node)) {
			paragraph = null;
			content.append(node);
		} else if (
			paragraph !== null ||
			!$isTextNode(node) ||
			node.getTextContent().trim() !== ""
		) {
			if (paragraph === null) {
				paragraph = $createParagraphNode();
				content.append(paragraph);
			}

			paragraph.append(node);
		}
	}

	return [summary, content];
}

function $flattenSummaryChildren(children: LexicalNode[]) {
	return children.flatMap((child) =>
		$isBlockElementNode(child) ? child.getChildren() : child,
	);
}

function $convertDetailsElement(element: HTMLElement): DOMConversionOutput {
	return {
		node: $createDetailsNode(element.hasAttribute("open")),
		after: $normalizeImportedDetailsChildren,
	};
}

function $convertSummaryElement(): DOMConversionOutput {
	return {
		node: $createDetailsSummaryNode(),
		after: $flattenSummaryChildren,
	};
}

function $convertContentElement(): DOMConversionOutput {
	return { node: $createDetailsContentNode() };
}

function getContentElement(element: HTMLElement) {
	return element.querySelector<HTMLElement>(
		':scope > [data-type="detailsContent"]',
	);
}

function setContentHidden(element: HTMLElement, hidden: boolean) {
	if (hidden) {
		element.setAttribute("hidden", "until-found");
	} else {
		element.removeAttribute("hidden");
	}
}

/** Collapsible block exported as `<details>`, its children are always one `DetailsSummaryNode` and one `DetailsContentNode` */
export class DetailsNode extends ElementNode {
	__open: boolean;

	static getType(): string {
		return "details";
	}

	static clone(node: DetailsNode): DetailsNode {
		return new DetailsNode(node.__open, node.__key);
	}

	constructor(open = false, key?: NodeKey) {
		super(key);
		this.__open = open;
	}

	static importJSON(serializedNode: SerializedDetailsNode): DetailsNode {
		return $createDetailsNode().updateFromJSON(serializedNode);
	}

	updateFromJSON(
		serializedNode: LexicalParseJSON<SerializedDetailsNode>,
	): this {
		return super
			.updateFromJSON(serializedNode)
			.setOpen(serializedNode.open === true);
	}

	exportJSON(compact?: false): SerializedDetailsNode;
	exportJSON(compact: boolean): SerializedPartial<SerializedDetailsNode>;
	exportJSON(compact = false): SerializedPartial<SerializedDetailsNode> {
		return { ...super.exportJSON(compact), open: this.getOpen() };
	}

	static importDOM(): DOMConversionMap | null {
		return {
			details: () => ({ conversion: $convertDetailsElement, priority: 1 }),
		};
	}

	exportDOM(): DOMExportOutput {
		const element = $getDocument().createElement("details");

		if (this.getOpen()) {
			element.setAttribute("open", "");
		}

		return { element };
	}

	createDOM(config: EditorConfig): HTMLElement {
		const element = $getDocument().createElement("div");
		element.setAttribute("data-type", "details");
		addClassNamesToElement(element, config.theme.details);

		if (this.__open) {
			element.setAttribute("data-open", "");
		}

		return element;
	}

	updateDOM(prevNode: this, element: HTMLElement): boolean {
		if (prevNode.__open !== this.__open) {
			element.toggleAttribute("data-open", this.__open);
			const content = getContentElement(element);

			if (content) {
				setContentHidden(content, !this.__open);
			}
		}

		return false;
	}

	canIndent(): false {
		return false;
	}

	getOpen(): boolean {
		return this.getLatest().__open;
	}

	setOpen(open: boolean): this {
		const writable = this.getWritable();
		writable.__open = open;
		return writable;
	}
}

/** Title of a `DetailsNode`, holds inline content and is exported as `<summary>` */
export class DetailsSummaryNode extends ElementNode {
	static getType(): string {
		return "details-summary";
	}

	static clone(node: DetailsSummaryNode): DetailsSummaryNode {
		return new DetailsSummaryNode(node.__key);
	}

	static importJSON(
		serializedNode: SerializedDetailsSummaryNode,
	): DetailsSummaryNode {
		return $createDetailsSummaryNode().updateFromJSON(serializedNode);
	}

	static importDOM(): DOMConversionMap | null {
		return {
			summary: () => ({ conversion: $convertSummaryElement, priority: 1 }),
		};
	}

	exportDOM(): DOMExportOutput {
		return { element: $getDocument().createElement("summary") };
	}

	createDOM(config: EditorConfig, editor: LexicalEditor): HTMLElement {
		const document = $getDocument();
		const element = document.createElement("div");
		element.setAttribute("data-type", "detailsSummary");
		addClassNamesToElement(element, config.theme.detailsSummary);

		const toggle = document.createElement("span");
		toggle.setAttribute(TOGGLE_ATTRIBUTE, "");
		toggle.setAttribute("aria-hidden", "true");
		toggle.setAttribute("contenteditable", "false");
		addClassNamesToElement(toggle, config.theme.detailsToggle);
		setDOMUnmanaged(toggle);

		const key = this.getKey();

		toggle.addEventListener("mousedown", (event) => event.preventDefault());
		toggle.addEventListener("click", (event) => {
			event.preventDefault();
			editor.update(() => {
				const details = $getNodeByKey(key)?.getParent();

				if ($isDetailsNode(details)) {
					$toggleDetailsOpen(details);
				}
			});
		});

		element.append(toggle);
		return element;
	}

	updateDOM(): boolean {
		return false;
	}

	getDOMSlot(element: HTMLElement): ElementDOMSlot<HTMLElement> {
		return super
			.getDOMSlot(element)
			.withAfter(element.querySelector(`:scope > [${TOGGLE_ATTRIBUTE}]`));
	}

	canIndent(): false {
		return false;
	}

	insertNewAfter(
		_selection: RangeSelection,
		restoreSelection = true,
	): ElementNode {
		const details = this.getParent();
		const content = this.getNextSibling();

		if (!$isDetailsNode(details) || !$isDetailsContentNode(content)) {
			const paragraph = $createParagraphNode();
			this.insertAfter(paragraph, restoreSelection);
			return paragraph;
		}

		$setDetailsOpen(details, true);
		const first = content.getFirstChild();

		if ($isElementNode(first)) {
			return first;
		}

		const paragraph = $createParagraphNode();

		if (first) {
			first.insertBefore(paragraph);
		} else {
			content.append(paragraph);
		}

		return paragraph;
	}
}

/** Collapsible part of a `DetailsNode`, holds blocks and is exported as `<div data-type="detailsContent">` */
export class DetailsContentNode extends ElementNode {
	static getType(): string {
		return "details-content";
	}

	static clone(node: DetailsContentNode): DetailsContentNode {
		return new DetailsContentNode(node.__key);
	}

	static importJSON(
		serializedNode: SerializedDetailsContentNode,
	): DetailsContentNode {
		return $createDetailsContentNode().updateFromJSON(serializedNode);
	}

	static importDOM(): DOMConversionMap | null {
		return {
			div: (element: HTMLElement) =>
				element.getAttribute("data-type") === "detailsContent"
					? { conversion: $convertContentElement, priority: 1 }
					: null,
		};
	}

	exportDOM(): DOMExportOutput {
		const element = $getDocument().createElement("div");
		element.setAttribute("data-type", "detailsContent");
		return { element };
	}

	createDOM(config: EditorConfig, editor: LexicalEditor): HTMLElement {
		const element = $getDocument().createElement("div");
		element.setAttribute("data-type", "detailsContent");
		addClassNamesToElement(element, config.theme.detailsContent);

		const details = this.getParent();

		if ($isDetailsNode(details) && !details.getOpen()) {
			setContentHidden(element, true);
		}

		const key = this.getKey();

		element.addEventListener("beforematch", () => {
			editor.update(() => {
				const parent = $getNodeByKey(key)?.getParent();

				if ($isDetailsNode(parent)) {
					$setDetailsOpen(parent, true);
				}
			});
		});

		return element;
	}

	updateDOM(): boolean {
		return false;
	}

	isShadowRoot(): boolean {
		return true;
	}

	canIndent(): false {
		return false;
	}
}

/** Opens or closes a details block, a selection inside the closed content moves to the end of the summary */
export function $setDetailsOpen(node: DetailsNode, open: boolean) {
	if (node.getOpen() === open) {
		return;
	}

	const selection = $getSelection();
	const content = node.getLastChild();

	if (
		!open &&
		$isRangeSelection(selection) &&
		$isDetailsContentNode(content) &&
		[selection.anchor, selection.focus].some((point) =>
			$findMatchingParent(point.getNode(), (parent) => parent.is(content)),
		)
	) {
		node.getFirstChild()?.selectEnd();
	}

	node.setOpen(open);
}

export function $toggleDetailsOpen(node: DetailsNode) {
	$setDetailsOpen(node, !node.getOpen());
}

export function $createDetailsNode(open = false): DetailsNode {
	return new DetailsNode(open);
}

export function $isDetailsNode(
	node: LexicalNode | null | undefined,
): node is DetailsNode {
	return node instanceof DetailsNode;
}

export function $createDetailsSummaryNode(): DetailsSummaryNode {
	return new DetailsSummaryNode();
}

export function $isDetailsSummaryNode(
	node: LexicalNode | null | undefined,
): node is DetailsSummaryNode {
	return node instanceof DetailsSummaryNode;
}

export function $createDetailsContentNode(): DetailsContentNode {
	return new DetailsContentNode();
}

export function $isDetailsContentNode(
	node: LexicalNode | null | undefined,
): node is DetailsContentNode {
	return node instanceof DetailsContentNode;
}
