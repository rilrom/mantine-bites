import { ColorSwatch, useProps } from "@mantine/core";
import type { RichTextEditorControlProps } from "../components/RichTextEditorControl.js";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import { BuiltInControl } from "./BuiltInControl.js";
import { setTextColor } from "./controls.js";

export interface RichTextEditorColorControlProps
	extends RichTextEditorControlProps {
	/** Color applied to the selected text, any valid CSS color */
	color: string;
}

export function RichTextEditorColorControl(
	props: RichTextEditorColorControlProps,
) {
	const { color, onClick, ...others } = useProps(
		"RichTextEditorColorControl",
		null,
		props,
	);
	const { editor, state, labels } = useRichTextEditorContext();

	const label = labels.colorControlLabel(color);

	return (
		<BuiltInControl
			label={label}
			active={state.color === color}
			onClick={(event) => {
				setTextColor(editor, color);
				onClick?.(event);
			}}
			{...others}
		>
			<ColorSwatch color={color} size={14} />
		</BuiltInControl>
	);
}

RichTextEditorColorControl.displayName = "RichTextEditorColorControl";
