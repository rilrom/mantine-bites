import { useProps } from "@mantine/core";
import { BracesIcon } from "../icons.js";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import { BuiltInControl } from "./BuiltInControl.js";
import type { RichTextEditorControlBaseProps } from "./createControl.js";

export interface RichTextEditorSourceCodeControlProps
	extends RichTextEditorControlBaseProps {}

export function RichTextEditorSourceCodeControl(
	props: RichTextEditorSourceCodeControlProps,
) {
	const {
		icon: Icon = BracesIcon,
		onClick,
		...others
	} = useProps("RichTextEditorSourceCodeControl", null, props);

	const { labels, getStyles, sourceCodeMode, toggleSourceCodeMode } =
		useRichTextEditorContext();

	return (
		<BuiltInControl
			label={labels.sourceCodeControlLabel}
			active={sourceCodeMode}
			availableInSourceCode
			onClick={(event) => {
				toggleSourceCodeMode();
				onClick?.(event);
			}}
			{...others}
		>
			<Icon {...getStyles("controlIcon")} />
		</BuiltInControl>
	);
}

RichTextEditorSourceCodeControl.displayName = "RichTextEditorSourceCodeControl";
