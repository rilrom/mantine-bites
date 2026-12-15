import { defineExtension, safeCast } from "lexical";
import { ImageNode } from "../nodes/ImageNode.js";
import { type ImageUploadOptions, registerImages } from "../utils/image.js";

/** Adds images and image uploads, required by `RichTextEditor.ImageUpload` */
export const ImageExtension = defineExtension({
	name: "@mantine-bites/lexical/Image",
	config: safeCast<ImageUploadOptions>({}),
	nodes: () => [ImageNode],
	register: (editor, config) => registerImages(editor, config),
});
