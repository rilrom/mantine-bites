import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useLexicalNodeSelection } from "@lexical/react/useLexicalNodeSelection";
import {
	addClassNamesToElement,
	removeClassNamesFromElement,
} from "@lexical/utils";
import {
	$applyNodeReplacement,
	$getDocument,
	CLICK_COMMAND,
	COMMAND_PRIORITY_LOW,
	DecoratorNode,
	type DOMConversionMap,
	type DOMConversionOutput,
	type DOMExportOutput,
	type EditorConfig,
	getComposedEventTarget,
	type LexicalNode,
	type LexicalParseJSON,
	type NodeKey,
	type SerializedLexicalNode,
	type SerializedPartial,
	type Spread,
} from "lexical";
import { createElement, useEffect } from "react";

export interface ImagePayload {
	/** Image URL, set as the `src` attribute */
	src: string;
	/** Alternative text, set as the `alt` attribute */
	alt?: string | null;
	/** Title, set as the `title` attribute */
	title?: string | null;
	/** Width in pixels, set as the `width` attribute */
	width?: number | null;
	/** Height in pixels, set as the `height` attribute */
	height?: number | null;
}

export type SerializedImageNode = Spread<
	{
		src: string;
		alt: string | null;
		title: string | null;
		width: number | null;
		height: number | null;
	},
	SerializedLexicalNode
>;

export type ImageUploadStatus = "uploading" | "error";

function parseDimension(value: string | null) {
	const number = value === null ? Number.NaN : Number.parseInt(value, 10);
	return Number.isFinite(number) && number > 0 ? number : null;
}

function parseString(value: unknown) {
	return typeof value === "string" ? value : null;
}

function parseNumber(value: unknown) {
	return typeof value === "number" && Number.isFinite(value) && value > 0
		? value
		: null;
}

function $convertImageElement(element: HTMLElement): DOMConversionOutput {
	const image = element as HTMLImageElement;

	return {
		node: $createImageNode({
			src: image.getAttribute("src") ?? "",
			alt: image.getAttribute("alt"),
			title: image.getAttribute("title"),
			width: parseDimension(image.getAttribute("width")),
			height: parseDimension(image.getAttribute("height")),
		}),
	};
}

function setOptionalAttribute(
	element: HTMLElement,
	name: string,
	value: string | number | null,
) {
	if (value === null) {
		element.removeAttribute(name);
	} else {
		element.setAttribute(name, String(value));
	}
}

function setUploadAttributes(
	element: HTMLElement,
	status: ImageUploadStatus | null,
) {
	element.toggleAttribute("data-uploading", status === "uploading");
	element.toggleAttribute("data-upload-error", status === "error");
}

interface ImageComponentProps {
	nodeKey: NodeKey;
	src: string;
	alt: string | null;
	title: string | null;
	width: number | null;
	height: number | null;
}

function ImageComponent({
	nodeKey,
	src,
	alt,
	title,
	width,
	height,
}: ImageComponentProps) {
	const [editor] = useLexicalComposerContext();
	const [isSelected, setSelected, clearSelection] =
		useLexicalNodeSelection(nodeKey);

	useEffect(
		() =>
			editor.registerCommand(
				CLICK_COMMAND,
				(event) => {
					const element = editor.getElementByKey(nodeKey);
					const target = getComposedEventTarget(event);

					if (
						!element ||
						!(target instanceof Node) ||
						!element.contains(target)
					) {
						return false;
					}

					if (!event.shiftKey) {
						clearSelection();
					}

					setSelected(true);
					return true;
				},
				COMMAND_PRIORITY_LOW,
			),
		[clearSelection, editor, nodeKey, setSelected],
	);

	useEffect(() => {
		const element = editor.getElementByKey(nodeKey);
		const className = editor._config.theme.imageSelected;

		if (!element || !className) {
			return;
		}

		if (isSelected) {
			addClassNamesToElement(element, className);
		} else {
			removeClassNamesFromElement(element, className);
		}
	}, [editor, isSelected, nodeKey]);

	return createElement("img", {
		src: src || undefined,
		alt: alt ?? undefined,
		title: title ?? undefined,
		width: width ?? undefined,
		height: height ?? undefined,
		draggable: false,
	});
}

/** Inline image exported as `<img>`, serialized with the `image` type */
export class ImageNode extends DecoratorNode<React.JSX.Element> {
	__src: string;
	__alt: string | null;
	__title: string | null;
	__width: number | null;
	__height: number | null;
	__uploadStatus: ImageUploadStatus | null = null;

	static getType(): string {
		return "image";
	}

	static clone(node: ImageNode): ImageNode {
		return new ImageNode(
			{
				src: node.__src,
				alt: node.__alt,
				title: node.__title,
				width: node.__width,
				height: node.__height,
			},
			node.__key,
		);
	}

	constructor(payload: ImagePayload = { src: "" }, key?: NodeKey) {
		super(key);
		this.__src = payload.src;
		this.__alt = payload.alt ?? null;
		this.__title = payload.title ?? null;
		this.__width = payload.width ?? null;
		this.__height = payload.height ?? null;
	}

	afterCloneFrom(prevNode: this): void {
		super.afterCloneFrom(prevNode);
		this.__uploadStatus = prevNode.__uploadStatus;
	}

	static importJSON(serializedNode: SerializedImageNode): ImageNode {
		return $createImageNode({ src: "" }).updateFromJSON(serializedNode);
	}

	updateFromJSON(serializedNode: LexicalParseJSON<SerializedImageNode>): this {
		return super.updateFromJSON(serializedNode).setImage({
			src: typeof serializedNode.src === "string" ? serializedNode.src : "",
			alt: parseString(serializedNode.alt),
			title: parseString(serializedNode.title),
			width: parseNumber(serializedNode.width),
			height: parseNumber(serializedNode.height),
		});
	}

	exportJSON(compact?: false): SerializedImageNode;
	exportJSON(compact: boolean): SerializedPartial<SerializedImageNode>;
	exportJSON(compact = false): SerializedPartial<SerializedImageNode> {
		const latest = this.getLatest();

		return {
			...super.exportJSON(compact),
			src: latest.__uploadStatus === null ? latest.__src : "",
			alt: latest.__alt,
			title: latest.__title,
			width: latest.__width,
			height: latest.__height,
		};
	}

	static importDOM(): DOMConversionMap | null {
		return {
			img: (element: HTMLElement) =>
				element.getAttribute("src")
					? { conversion: $convertImageElement, priority: 0 }
					: null,
		};
	}

	exportDOM(): DOMExportOutput {
		const latest = this.getLatest();

		if (latest.__uploadStatus !== null) {
			return { element: null };
		}

		const element = $getDocument().createElement("img");
		element.setAttribute("src", latest.__src);
		setOptionalAttribute(element, "alt", latest.__alt);
		setOptionalAttribute(element, "title", latest.__title);
		setOptionalAttribute(element, "width", latest.__width);
		setOptionalAttribute(element, "height", latest.__height);
		return { element };
	}

	createDOM(config: EditorConfig): HTMLElement {
		const element = $getDocument().createElement("span");
		addClassNamesToElement(element, config.theme.image);
		setUploadAttributes(element, this.__uploadStatus);
		return element;
	}

	updateDOM(prevNode: this, element: HTMLElement): boolean {
		if (prevNode.__uploadStatus !== this.__uploadStatus) {
			setUploadAttributes(element, this.__uploadStatus);
		}

		return false;
	}

	decorate(): React.JSX.Element {
		return createElement(ImageComponent, {
			nodeKey: this.getKey(),
			src: this.__src,
			alt: this.__alt,
			title: this.__title,
			width: this.__width,
			height: this.__height,
		});
	}

	getSrc(): string {
		return this.getLatest().__src;
	}

	getAlt(): string | null {
		return this.getLatest().__alt;
	}

	getTitle(): string | null {
		return this.getLatest().__title;
	}

	getWidth(): number | null {
		return this.getLatest().__width;
	}

	getHeight(): number | null {
		return this.getLatest().__height;
	}

	/** Returns the status of the upload this node is a placeholder for, `null` once the image is uploaded */
	getUploadStatus(): ImageUploadStatus | null {
		return this.getLatest().__uploadStatus;
	}

	/** Updates the given image attributes and keeps the others */
	setImage(payload: Partial<ImagePayload>): this {
		const writable = this.getWritable();
		writable.__src = payload.src ?? writable.__src;
		writable.__alt = payload.alt !== undefined ? payload.alt : writable.__alt;
		writable.__title =
			payload.title !== undefined ? payload.title : writable.__title;
		writable.__width =
			payload.width !== undefined ? payload.width : writable.__width;
		writable.__height =
			payload.height !== undefined ? payload.height : writable.__height;
		return writable;
	}

	/** Marks the node as the placeholder of an upload, pass `null` to turn it into a regular image */
	setUploadStatus(status: ImageUploadStatus | null): this {
		const writable = this.getWritable();
		writable.__uploadStatus = status;
		return writable;
	}
}

export function $createImageNode(payload: ImagePayload): ImageNode {
	return $applyNodeReplacement(new ImageNode(payload));
}

export function $isImageNode(
	node: LexicalNode | null | undefined,
): node is ImageNode {
	return node instanceof ImageNode;
}
