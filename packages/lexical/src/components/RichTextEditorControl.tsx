import {
	type BoxProps,
	type CompoundStylesApiProps,
	type ElementProps,
	type Factory,
	factory,
	UnstyledButton,
	useProps,
} from "@mantine/core";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import classes from "../RichTextEditor.module.css";

export type RichTextEditorControlStylesNames = "control";

export interface RichTextEditorControlProps
	extends BoxProps,
		CompoundStylesApiProps<RichTextEditorControlFactory>,
		ElementProps<"button"> {
	/** Determines whether the control has active styles and `aria-pressed="true"` */
	active?: boolean;
	/** Determines whether the control can be interacted with, set to `false` to use the control as a label, `true` by default */
	interactive?: boolean;
	/** Determines whether the control stays enabled while the editor is read only, `false` by default */
	availableInReadOnly?: boolean;
}

export type RichTextEditorControlFactory = Factory<{
	props: RichTextEditorControlProps;
	ref: HTMLButtonElement;
	stylesNames: RichTextEditorControlStylesNames;
	compound: true;
}>;

const defaultProps = {
	interactive: true,
} satisfies Partial<RichTextEditorControlProps>;

export const RichTextEditorControl = factory<RichTextEditorControlFactory>(
	(_props) => {
		const props = useProps("RichTextEditorControl", defaultProps, _props);

		const {
			classNames,
			className,
			style,
			styles,
			vars,
			interactive,
			availableInReadOnly,
			active,
			disabled,
			onMouseDown,
			mod,
			...others
		} = props;

		const { getStyles, state, unstyled, variant } = useRichTextEditorContext();
		const isDisabled = disabled || (!state.isEditable && !availableInReadOnly);

		return (
			<UnstyledButton
				aria-pressed={interactive && active !== undefined ? active : undefined}
				{...others}
				{...getStyles("control", { className, style, classNames, styles })}
				unstyled={unstyled}
				variant={variant}
				disabled={isDisabled}
				tabIndex={interactive ? undefined : -1}
				aria-hidden={!interactive || undefined}
				data-rich-text-editor-control
				mod={[{ active, disabled: isDisabled, interactive }, mod]}
				onMouseDown={(event) => {
					event.preventDefault();
					onMouseDown?.(event);
				}}
			/>
		);
	},
);

RichTextEditorControl.classes = classes;

RichTextEditorControl.displayName = "RichTextEditorControl";
