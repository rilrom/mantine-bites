import { CodeExtension } from "@lexical/code";
import { HorizontalRuleExtension } from "@lexical/extension";
import { HistoryExtension } from "@lexical/history";
import { AutoLinkNode, LinkExtension } from "@lexical/link";
import { CheckListExtension, ListExtension } from "@lexical/list";
import { RichTextExtension } from "@lexical/rich-text";
import { TableExtension } from "@lexical/table";
import {
	type AnyLexicalExtension,
	type AnyLexicalExtensionArgument,
	configExtension,
	defineExtension,
	type LexicalExtensionConfig,
} from "lexical";
import { DetailsExtension } from "./DetailsExtension.js";
import { ImageExtension } from "./ImageExtension.js";

/** Config merged over the extension defaults, or `false` to leave the extension out */
export type StarterKitOption<Extension extends AnyLexicalExtension> =
	| false
	| Partial<LexicalExtensionConfig<Extension>>;

export interface StarterKitOptions {
	/** Code blocks */
	code?: false;
	/** Collapsible details blocks */
	details?: false;
	/** Undo and redo, set to `false` when using the collaboration plugin */
	history?: StarterKitOption<typeof HistoryExtension>;
	/** Horizontal rules */
	horizontalRule?: false;
	/** Images, set `onImageUpload` to enable uploads */
	image?: StarterKitOption<typeof ImageExtension>;
	/** Links, set `validateUrl` to restrict URLs and `attributes` to change the link defaults */
	link?: StarterKitOption<typeof LinkExtension>;
	/** Bullet and ordered lists, `false` also leaves out task lists */
	list?: StarterKitOption<typeof ListExtension>;
	/** Tables */
	table?: StarterKitOption<typeof TableExtension>;
	/** Task lists */
	taskList?: StarterKitOption<typeof CheckListExtension>;
}

function optional<Extension extends AnyLexicalExtension>(
	extension: Extension,
	option: StarterKitOption<Extension> | undefined,
): AnyLexicalExtensionArgument[] {
	if (option === false) {
		return [];
	}

	return [option ? configExtension(extension, option) : extension];
}

/** Creates an extension with everything the built-in controls need, set an option to `false` to leave a feature out */
export function starterKit({
	code,
	details,
	history,
	horizontalRule,
	image,
	link,
	list,
	table,
	taskList,
}: StarterKitOptions = {}) {
	return defineExtension({
		name: "@mantine-bites/lexical/StarterKit",
		nodes: () => (link === false ? [] : [AutoLinkNode]),
		dependencies: [
			RichTextExtension,
			...optional(HistoryExtension, history),
			...optional(ListExtension, list),
			...optional(CheckListExtension, list === false ? false : taskList),
			...optional(LinkExtension, link),
			...optional(HorizontalRuleExtension, horizontalRule),
			...optional(TableExtension, table),
			...optional(CodeExtension, code),
			...optional(DetailsExtension, details),
			...optional(ImageExtension, image),
		],
	});
}
