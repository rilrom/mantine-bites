import { useProps } from "@mantine/core";
import { PilcrowIcon } from "../icons.js";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import { BuiltInControl } from "./BuiltInControl.js";
import type { RichTextEditorControlBaseProps } from "./createControl.js";

export interface RichTextEditorInvisibleCharactersControlProps
	extends RichTextEditorControlBaseProps {}

export function RichTextEditorInvisibleCharactersControl(
	props: RichTextEditorInvisibleCharactersControlProps,
) {
	const {
		icon: Icon = PilcrowIcon,
		onClick,
		...others
	} = useProps("RichTextEditorInvisibleCharactersControl", null, props);

	const {
		labels,
		getStyles,
		invisibleCharactersVisible,
		toggleInvisibleCharacters,
	} = useRichTextEditorContext();

	return (
		<BuiltInControl
			label={labels.invisibleCharactersControlLabel}
			active={invisibleCharactersVisible}
			onClick={(event) => {
				toggleInvisibleCharacters();
				onClick?.(event);
			}}
			{...others}
		>
			<Icon {...getStyles("controlIcon")} />
		</BuiltInControl>
	);
}

RichTextEditorInvisibleCharactersControl.displayName =
	"RichTextEditorInvisibleCharactersControl";
