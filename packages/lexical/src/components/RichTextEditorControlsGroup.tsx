import {
	Box,
	type BoxProps,
	type CompoundStylesApiProps,
	type ElementProps,
	type Factory,
	factory,
	useProps,
} from "@mantine/core";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import classes from "../RichTextEditor.module.css";

export type RichTextEditorControlsGroupStylesNames = "controlsGroup";

export interface RichTextEditorControlsGroupProps
	extends BoxProps,
		CompoundStylesApiProps<RichTextEditorControlsGroupFactory>,
		ElementProps<"div"> {}

export type RichTextEditorControlsGroupFactory = Factory<{
	props: RichTextEditorControlsGroupProps;
	ref: HTMLDivElement;
	stylesNames: RichTextEditorControlsGroupStylesNames;
	compound: true;
}>;

export const RichTextEditorControlsGroup =
	factory<RichTextEditorControlsGroupFactory>((_props) => {
		const props = useProps("RichTextEditorControlsGroup", null, _props);

		const { classNames, className, style, styles, vars, variant, ...others } =
			props;

		const ctx = useRichTextEditorContext();
		const { getStyles } = ctx;

		return (
			<Box
				role="group"
				variant={variant || ctx.variant}
				{...getStyles("controlsGroup", {
					className,
					style,
					classNames,
					styles,
				})}
				{...others}
			/>
		);
	});

RichTextEditorControlsGroup.classes = classes;

RichTextEditorControlsGroup.displayName = "RichTextEditorControlsGroup";
