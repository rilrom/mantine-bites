import {
	RichTextEditorControl,
	type RichTextEditorControlProps,
} from "../components/RichTextEditorControl.js";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";

interface BuiltInControlProps extends RichTextEditorControlProps {
	label: string;
	availableInSourceCode?: boolean;
}

/** Base of every built-in control, disabled in source code mode unless `availableInSourceCode` is set */
export function BuiltInControl({
	label,
	availableInSourceCode = false,
	disabled,
	...others
}: BuiltInControlProps) {
	const { sourceCodeMode } = useRichTextEditorContext();

	return (
		<RichTextEditorControl
			aria-label={label}
			title={label}
			{...others}
			disabled={disabled || (sourceCodeMode && !availableInSourceCode)}
		/>
	);
}
