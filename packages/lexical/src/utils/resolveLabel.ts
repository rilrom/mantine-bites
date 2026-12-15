import type { RichTextEditorStringLabel } from "../controls/createControl.js";
import type { RichTextEditorLabels } from "../labels.js";

/** Returns the label stored under the key, or the text itself when it is not a key of `labels` */
export function resolveLabel(
	labels: RichTextEditorLabels,
	label: RichTextEditorStringLabel | (string & {}),
) {
	const value: unknown = labels[label as RichTextEditorStringLabel];
	return typeof value === "string" ? value : label;
}
