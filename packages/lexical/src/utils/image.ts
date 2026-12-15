import { DRAG_DROP_PASTE } from "@lexical/rich-text";
import {
	$getNodeByKey,
	$getRoot,
	$getSelection,
	$insertNodes,
	$isRangeSelection,
	COMMAND_PRIORITY_LOW,
	createCommand,
	HISTORY_MERGE_TAG,
	type LexicalCommand,
	type LexicalEditor,
	mergeRegister,
	type NodeKey,
	PASTE_COMMAND,
	SKIP_SCROLL_INTO_VIEW_TAG,
} from "lexical";
import {
	$createImageNode,
	$isImageNode,
	ImageNode,
	type ImagePayload,
} from "../nodes/ImageNode.js";

export interface ImageUploadResult {
	/** URL of the uploaded image, set as `src` attribute */
	src: string;
	/** Alternative text of the uploaded image, set as `alt` attribute */
	alt?: string;
	/** Title of the uploaded image, set as `title` attribute */
	title?: string;
}

export interface ImageUploadOptions {
	/** Called for every image file that is picked with `RichTextEditor.ImageUpload`, pasted or dropped, must return a promise that resolves to the uploaded image URL or to an object with `src` and optional `alt` and `title` */
	onImageUpload?: (file: File) => Promise<string | ImageUploadResult>;
	/** Called when an image upload fails, the placeholder is marked with `data-upload-error` and removed 3 seconds later */
	onImageUploadError?: (file: File, error: unknown) => void;
}

/** Inserts an image at the selection, or at the end of the document when there is no selection. */
export const INSERT_IMAGE_COMMAND: LexicalCommand<ImagePayload> = createCommand(
	"INSERT_IMAGE_COMMAND",
);

/** Uploads the image files with `onImageUpload`, showing a placeholder at the selection while each upload runs. */
export const UPLOAD_IMAGES_COMMAND: LexicalCommand<File[]> = createCommand(
	"UPLOAD_IMAGES_COMMAND",
);

const FAILED_UPLOAD_REMOVAL_DELAY = 3000;
const SETTLE_TAGS = [HISTORY_MERGE_TAG, SKIP_SCROLL_INTO_VIEW_TAG];

type SettledUpload =
	| { status: "success"; result: ImageUploadResult }
	| { status: "error"; removed: boolean };

interface Upload {
	blobUrl: string | null;
	settled: SettledUpload | null;
}

const editorUploads = new WeakMap<LexicalEditor, Map<NodeKey, Upload>>();

function getUploads(editor: LexicalEditor) {
	let uploads = editorUploads.get(editor);

	if (!uploads) {
		uploads = new Map();
		editorUploads.set(editor, uploads);
	}

	return uploads;
}

/** Returns whether the document has an image that is still uploading. */
export function $hasPendingUploads(editor: LexicalEditor) {
	return [...getUploads(editor)].some(
		([key, { settled }]) =>
			settled === null && $isImageNode($getNodeByKey(key)),
	);
}

function createBlobUrl(file: File) {
	return typeof URL.createObjectURL === "function"
		? URL.createObjectURL(file)
		: null;
}

function revokeBlobUrl(upload: Upload) {
	if (upload.blobUrl !== null) {
		URL.revokeObjectURL(upload.blobUrl);
		upload.blobUrl = null;
	}
}

/** Returns the files of the list whose MIME type starts with `image/`. */
export function getImageFiles(
	files: FileList | readonly File[] | null | undefined,
): File[] {
	return Array.from(files ?? []).filter((file) =>
		file.type.startsWith("image/"),
	);
}

function hasContentBesidesImage(html: string) {
	const { body } = new DOMParser().parseFromString(html, "text/html");
	return (
		body.textContent.trim() !== "" || body.querySelectorAll("img").length > 1
	);
}

function $applySettledUpload(key: NodeKey, { settled }: Upload) {
	const node = $getNodeByKey(key);

	if (!$isImageNode(node) || node.getUploadStatus() === null || !settled) {
		return;
	}

	if (settled.status === "success") {
		const { src, alt, title } = settled.result;
		node
			.setImage({ src, alt: alt ?? null, title: title ?? null })
			.setUploadStatus(null);
	} else if (settled.removed) {
		node.remove();
	} else if (node.getUploadStatus() !== "error") {
		node.setUploadStatus("error");
	}
}

function settleUpload(
	editor: LexicalEditor,
	key: NodeKey,
	settled: SettledUpload,
) {
	const upload = getUploads(editor).get(key);

	if (!upload) {
		return;
	}

	upload.settled = settled;

	if (settled.status === "success") {
		revokeBlobUrl(upload);
	} else {
		setTimeout(() => {
			settled.removed = true;
			revokeBlobUrl(upload);
			editor.update(() => $applySettledUpload(key, upload), {
				tag: SETTLE_TAGS,
			});
		}, FAILED_UPLOAD_REMOVAL_DELAY);
	}

	editor.update(() => $applySettledUpload(key, upload), {
		tag: SETTLE_TAGS,
	});
}

function startUpload(
	editor: LexicalEditor,
	file: File,
	key: NodeKey,
	onImageUpload: NonNullable<ImageUploadOptions["onImageUpload"]>,
	onImageUploadError: ImageUploadOptions["onImageUploadError"],
) {
	Promise.resolve()
		.then(() => onImageUpload(file))
		.then(
			(result) => {
				settleUpload(editor, key, {
					status: "success",
					result: typeof result === "string" ? { src: result } : result,
				});
			},
			(error: unknown) => {
				onImageUploadError?.(file, error);
				settleUpload(editor, key, { status: "error", removed: false });
			},
		);
}

function $insertImageNodes(nodes: ImageNode[]) {
	if ($getSelection() === null) {
		$getRoot().selectEnd();
	}

	$insertNodes(nodes);
}

/** Inserts a placeholder for every image file at the selection and uploads the files with `onImageUpload`, returns `false` when there is nothing to upload. */
export function $uploadImageFiles(
	editor: LexicalEditor,
	files: readonly File[],
	options: ImageUploadOptions,
) {
	const { onImageUpload, onImageUploadError } = options;
	const images = getImageFiles(files);

	if (!onImageUpload || images.length === 0) {
		return false;
	}

	const uploads = getUploads(editor);
	const started = images.map((file) => {
		const blobUrl = createBlobUrl(file);
		const node = $createImageNode({ src: blobUrl ?? "" }).setUploadStatus(
			"uploading",
		);
		uploads.set(node.getKey(), { blobUrl, settled: null });
		return { file, node };
	});

	$insertImageNodes(started.map(({ node }) => node));

	for (const { file, node } of started) {
		startUpload(editor, file, node.getKey(), onImageUpload, onImageUploadError);
	}

	return true;
}

function $removeEmptyImage(node: ImageNode) {
	if (node.getUploadStatus() === null && node.getSrc() === "") {
		node.remove();
	}
}

/** Registers the image commands, image paste and drop uploads, and the cleanup of upload placeholders, `options` is read on every upload. */
export function registerImages(
	editor: LexicalEditor,
	options: ImageUploadOptions | (() => ImageUploadOptions) = {},
) {
	const getOptions = typeof options === "function" ? options : () => options;

	return mergeRegister(
		editor.registerNodeTransform(ImageNode, $removeEmptyImage),
		editor.registerMutationListener(
			ImageNode,
			(mutations) => {
				const uploads = getUploads(editor);
				const restored = [...mutations].flatMap(([key, mutation]) => {
					const upload = uploads.get(key);
					return mutation !== "destroyed" && upload?.settled
						? [{ key, upload }]
						: [];
				});

				if (restored.length > 0) {
					editor.update(
						() => {
							for (const { key, upload } of restored) {
								$applySettledUpload(key, upload);
							}
						},
						{ tag: SETTLE_TAGS },
					);
				}
			},
			{ skipInitialization: true },
		),
		editor.registerCommand(
			INSERT_IMAGE_COMMAND,
			(payload) => {
				$insertImageNodes([$createImageNode(payload)]);
				return true;
			},
			COMMAND_PRIORITY_LOW,
		),
		editor.registerCommand(
			UPLOAD_IMAGES_COMMAND,
			(files) => $uploadImageFiles(editor, files, getOptions()),
			COMMAND_PRIORITY_LOW,
		),
		editor.registerCommand(
			DRAG_DROP_PASTE,
			(files) => $uploadImageFiles(editor, files, getOptions()),
			COMMAND_PRIORITY_LOW,
		),
		editor.registerCommand(
			PASTE_COMMAND,
			(event) => {
				const data = "clipboardData" in event ? event.clipboardData : null;
				const files = getImageFiles(data?.files);
				const currentOptions = getOptions();

				if (!data || files.length === 0 || !currentOptions.onImageUpload) {
					return false;
				}

				// Excel and Word add a picture of the copied content next to its HTML.
				if (hasContentBesidesImage(data.getData("text/html"))) {
					return false;
				}

				event.preventDefault();
				const text = data.getData("text/plain");
				const selection = $getSelection();

				if (text.trim() !== "" && $isRangeSelection(selection)) {
					selection.insertRawText(text);
				}

				return $uploadImageFiles(editor, files, currentOptions);
			},
			COMMAND_PRIORITY_LOW,
		),
	);
}
