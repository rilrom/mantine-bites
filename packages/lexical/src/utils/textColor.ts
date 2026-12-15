import { $isTextNode, type DOMConversionMap, TextNode } from "lexical";

const INLINE_TEXT_SELECTOR =
	"span, b, strong, i, em, u, s, mark, code, sub, sup, a";

function getInlineColor(node: Node) {
	let element = node.parentElement;

	if (element?.closest("pre")) {
		return "";
	}

	while (element?.matches(INLINE_TEXT_SELECTOR)) {
		if (element.style.color) {
			return element.style.color;
		}

		element = element.parentElement;
	}

	return "";
}

/** Keeps the inline text color that Lexical drops when it imports HTML */
export const TEXT_COLOR_IMPORT: DOMConversionMap = {
	// This overrides text instead of `span`, so it cannot take priority over custom nodes that import from `span`.
	"#text": (node) => {
		const color = getInlineColor(node);
		const original = color ? TextNode.importDOM?.()?.["#text"]?.(node) : null;

		if (!original) {
			return null;
		}

		return {
			...original,
			conversion: (element) => {
				const output = original.conversion(element);

				for (const child of [output?.node ?? []].flat()) {
					if ($isTextNode(child)) {
						child.setStyle(`color: ${color};`);
					}
				}

				return output;
			},
		};
	},
};
