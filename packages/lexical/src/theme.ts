import { CodeHighlightNode, CodeNode } from "@lexical/code";
import { AutoLinkNode, LinkNode } from "@lexical/link";
import { ListItemNode, ListNode } from "@lexical/list";
import { HorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { TableCellNode, TableNode, TableRowNode } from "@lexical/table";
import { deepMerge } from "@mantine/core";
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

/** Nodes registered on every `RichTextEditor`, the built-in controls depend on them */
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

const codeHighlight: Record<string, string> = {};

for (const [className, tokens] of Object.entries(TOKEN_GROUPS)) {
	for (const token of tokens) {
		codeHighlight[token] = classes[className] ?? className;
	}
}

/** Lexical theme used by `RichTextEditor`, maps Lexical nodes and text formats to the package styles */
export const RICH_TEXT_EDITOR_THEME: EditorThemeClasses = {
	code: classes.codeBlock,
	codeHighlight,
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

export function mergeTheme(theme: EditorThemeClasses | undefined) {
	return theme
		? deepMerge(RICH_TEXT_EDITOR_THEME, theme)
		: RICH_TEXT_EDITOR_THEME;
}

export function mergeNodes(nodes: readonly RichTextEditorNode[] | undefined) {
	if (!nodes) {
		return RICH_TEXT_EDITOR_NODES;
	}

	return Array.from(new Set([...RICH_TEXT_EDITOR_NODES, ...nodes]));
}
