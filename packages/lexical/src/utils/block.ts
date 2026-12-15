import { $findMatchingParent } from "@lexical/utils";
import { $isRootOrShadowRoot, type LexicalNode } from "lexical";

/** Returns the ancestor, or the node itself, that sits directly under the root or a shadow root. Unlike `getTopLevelElement` it does not throw when that is a text node. */
export function $getNodeUnderRoot(node: LexicalNode): LexicalNode | null {
	return $findMatchingParent(node, (candidate) => {
		const parent = candidate.getParent();
		return parent !== null && $isRootOrShadowRoot(parent);
	});
}
