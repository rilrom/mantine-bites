import {
	Box,
	type BoxProps,
	type CompoundStylesApiProps,
	type ElementProps,
	type Factory,
	factory,
	rem,
	useProps,
} from "@mantine/core";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import classes from "../RichTextEditor.module.css";

export type RichTextEditorToolbarStylesNames = "toolbar";

export interface RichTextEditorToolbarProps
	extends BoxProps,
		CompoundStylesApiProps<RichTextEditorToolbarFactory>,
		ElementProps<"div"> {
	/** Determines whether `position: sticky` styles are added to the toolbar, `false` by default */
	sticky?: boolean;
	/** Sets top style to offset elements with fixed position, `0` by default */
	stickyOffset?: React.CSSProperties["top"];
}

export type RichTextEditorToolbarFactory = Factory<{
	props: RichTextEditorToolbarProps;
	ref: HTMLDivElement;
	stylesNames: RichTextEditorToolbarStylesNames;
	compound: true;
}>;

export const RichTextEditorToolbar = factory<RichTextEditorToolbarFactory>(
	(_props) => {
		const props = useProps("RichTextEditorToolbar", null, _props);

		const {
			classNames,
			className,
			style,
			styles,
			vars,
			sticky,
			stickyOffset,
			mod,
			variant,
			...others
		} = props;

		const ctx = useRichTextEditorContext();
		const { getStyles } = ctx;

		return (
			<Box
				role="toolbar"
				variant={variant || ctx.variant}
				mod={[{ sticky }, mod]}
				{...getStyles("toolbar", {
					className,
					style: [{ "--rte-sticky-offset": rem(stickyOffset) }, style],
					classNames,
					styles,
				})}
				{...others}
			/>
		);
	},
);

RichTextEditorToolbar.classes = classes;

RichTextEditorToolbar.displayName = "RichTextEditorToolbar";
