import { useProps } from "@mantine/core";
import { useControlStatus } from "../hooks/useControlStatus.js";
import { BracesIcon } from "../icons.js";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import { $hasPendingUploads } from "../utils/image.js";
import { BuiltInControl } from "./BuiltInControl.js";
import type { RichTextEditorControlBaseProps } from "./createControl.js";

export interface RichTextEditorSourceCodeControlProps
	extends RichTextEditorControlBaseProps {}

export function RichTextEditorSourceCodeControl(
	props: RichTextEditorSourceCodeControlProps,
) {
	const {
		icon: Icon = BracesIcon,
		disabled,
		onClick,
		...others
	} = useProps("RichTextEditorSourceCodeControl", null, props);

	const {
		editor,
		state,
		labels,
		getStyles,
		sourceCodeMode,
		toggleSourceCodeMode,
	} = useRichTextEditorContext();
	// The HTML source leaves out images that are still uploading.
	const uploading = useControlStatus(editor, state, (_, currentEditor) =>
		$hasPendingUploads(currentEditor),
	);

	return (
		<BuiltInControl
			label={labels.sourceCodeControlLabel}
			active={sourceCodeMode}
			availableInSourceCode
			availableInReadOnly={sourceCodeMode}
			disabled={disabled || uploading}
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
