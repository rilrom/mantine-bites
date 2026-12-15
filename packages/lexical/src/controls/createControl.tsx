import type { LexicalEditor } from "lexical";
import type { RichTextEditorControlProps } from "../components/RichTextEditorControl.js";
import { useControlStatus } from "../hooks/useControlStatus.js";
import type { RichTextEditorState } from "../hooks/useRichTextEditorState.js";
import type { RichTextEditorIcon } from "../icons.js";
import type { RichTextEditorLabels } from "../labels.js";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import { BuiltInControl } from "./BuiltInControl.js";

export interface RichTextEditorControlBaseProps
	extends RichTextEditorControlProps {
	/** Icon component rendered inside the control, replaces the default icon */
	icon?: RichTextEditorIcon;
}

export type RichTextEditorStringLabel = {
	[K in keyof RichTextEditorLabels]: RichTextEditorLabels[K] extends string
		? K
		: never;
}[keyof RichTextEditorLabels];

export interface CreateControlOptions {
	/** Key of the `labels` object or plain text, used for `aria-label` and `title` */
	label: RichTextEditorStringLabel | (string & {});
	/** Default icon of the control */
	icon: RichTextEditorIcon;
	/** Returns whether the control is active for the current selection, called in an editor read on every update so it can use `$` functions */
	isActive?: (state: RichTextEditorState, editor: LexicalEditor) => boolean;
	/** Returns whether the control is disabled, called in an editor read on every update. `RichTextEditor.Control` is always disabled when the editor is read only */
	isDisabled?: (state: RichTextEditorState, editor: LexicalEditor) => boolean;
	/** Called when the control is clicked */
	operation: (editor: LexicalEditor, state: RichTextEditorState) => void;
}

/** Creates a toolbar control bound to the editor of the closest `RichTextEditor` */
export function createControl({
	label,
	icon,
	isActive,
	isDisabled,
	operation,
}: CreateControlOptions) {
	function Control({
		icon: Icon = icon,
		onClick,
		...others
	}: RichTextEditorControlBaseProps) {
		const { editor, state, labels, getStyles } = useRichTextEditorContext();

		const active = useControlStatus(editor, state, isActive);
		const disabled = useControlStatus(editor, state, isDisabled);

		const value: unknown = labels[label as RichTextEditorStringLabel];
		const text = typeof value === "string" ? value : label;

		return (
			<BuiltInControl
				label={text}
				active={active}
				disabled={disabled}
				onClick={(event) => {
					operation(editor, state);
					onClick?.(event);
				}}
				{...others}
			>
				<Icon {...getStyles("controlIcon")} />
			</BuiltInControl>
		);
	}

	Control.displayName = `RichTextEditorControl(${label})`;

	return Control;
}
