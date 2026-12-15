import { CodeHighlightNode, CodeNode } from "@lexical/code";
import { HorizontalRuleNode } from "@lexical/extension";
import { AutoLinkNode, LinkNode } from "@lexical/link";
import { ListItemNode, ListNode } from "@lexical/list";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { TableCellNode, TableNode, TableRowNode } from "@lexical/table";
import type {
	EditorThemeClasses,
	Klass,
	LexicalNode,
	LexicalNodeReplacement,
} from "lexical";
import {
	DetailsContentNode,
	DetailsNode,
	DetailsSummaryNode,
} from "./nodes/DetailsNode.js";
import { ImageNode } from "./nodes/ImageNode.js";
import classes from "./RichTextEditor.module.css";

export type RichTextEditorNode = Klass<LexicalNode> | LexicalNodeReplacement;

/** Nodes registered by `starterKit()`, use them to render saved content in an editor that is not built from extensions */
export const RICH_TEXT_EDITOR_NODES: readonly RichTextEditorNode[] = [
	HeadingNode,
	QuoteNode,
	ListNode,
	ListItemNode,
	LinkNode,
	AutoLinkNode,
	CodeNode,
	CodeHighlightNode,
	HorizontalRuleNode,
	TableNode,
	TableRowNode,
	TableCellNode,
	DetailsNode,
	DetailsSummaryNode,
	DetailsContentNode,
	ImageNode,
];

const TOKEN_GROUPS: Record<string, readonly string[]> = {
	tokenComment: ["comment", "prolog", "doctype", "cdata"],
	tokenPunctuation: ["punctuation"],
	tokenProperty: [
		"property",
		"tag",
		"boolean",
		"number",
		"constant",
		"symbol",
		"deleted",
	],
	tokenSelector: ["selector", "attr", "string", "char", "builtin", "inserted"],
	tokenOperator: ["operator", "entity", "url"],
	tokenKeyword: ["atrule", "keyword", "atom"],
	tokenFunction: ["function", "class", "class-name"],
	tokenVariable: ["regex", "important", "variable", "namespace"],
};

function createCodeHighlightTheme() {
	const codeHighlight: Record<string, string> = {};

	for (const [className, tokens] of Object.entries(TOKEN_GROUPS)) {
		for (const token of tokens) {
			codeHighlight[token] = classes[className] ?? className;
		}
	}

	return codeHighlight;
}

export function createRichTextEditorTheme(): EditorThemeClasses {
	return {
		code: classes.codeBlock,
		codeHighlight: createCodeHighlightTheme(),
		details: classes.details,
		detailsContent: classes.detailsContent,
		detailsSummary: classes.detailsSummary,
		detailsToggle: classes.detailsToggle,
		hr: classes.hr,
		hrSelected: classes.hrSelected,
		image: classes.image,
		imageSelected: classes.imageSelected,
		list: {
			checklist: classes.checkList,
			listitemChecked: classes.listItemChecked,
			listitemUnchecked: classes.listItemUnchecked,
			nested: {
				listitem: classes.nestedListItem,
			},
		},
		table: classes.table,
		tableCell: classes.tableCell,
		tableCellHeader: classes.tableCellHeader,
		tableCellSelected: classes.tableCellSelected,
		tableScrollableWrapper: classes.tableScrollableWrapper,
		tableSelection: classes.tableSelection,
		text: {
			underline: classes.textUnderline,
			strikethrough: classes.textStrikethrough,
			underlineStrikethrough: classes.textUnderlineStrikethrough,
		},
	};
}

/** Lexical theme used by `RichTextEditor`, maps Lexical nodes and text formats to the package styles */
export const RICH_TEXT_EDITOR_THEME: EditorThemeClasses =
	createRichTextEditorTheme();
