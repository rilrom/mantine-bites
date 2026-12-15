import { defineExtension } from "lexical";
import {
	DetailsContentNode,
	DetailsNode,
	DetailsSummaryNode,
} from "../nodes/DetailsNode.js";
import { registerDetails } from "../utils/details.js";

/** Adds collapsible details blocks, required by `RichTextEditor.Details` */
export const DetailsExtension = defineExtension({
	name: "@mantine-bites/lexical/Details",
	nodes: () => [DetailsNode, DetailsSummaryNode, DetailsContentNode],
	register: (editor) => registerDetails(editor),
});
