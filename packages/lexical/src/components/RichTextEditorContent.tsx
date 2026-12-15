import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import {
	Box,
	type BoxProps,
	type CompoundStylesApiProps,
	type ElementProps,
	type Factory,
	factory,
	Typography,
	useProps,
} from "@mantine/core";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import classes from "../RichTextEditor.module.css";

export type RichTextEditorContentStylesNames =
	| "typography"
	| "content"
	| "placeholder"
	| "sourceCode";

export interface RichTextEditorContentProps
	extends BoxProps,
		CompoundStylesApiProps<RichTextEditorContentFactory>,
		ElementProps<"div"> {
	/** Text displayed when the editor is empty, also used as `aria-placeholder` */
	placeholder?: string;
	/** Props passed down to the Lexical `ContentEditable` element */
	editableProps?: Omit<
		React.ComponentProps<typeof ContentEditable>,
		"placeholder" | "aria-placeholder"
	>;
}

export type RichTextEditorContentFactory = Factory<{
	props: RichTextEditorContentProps;
	ref: HTMLDivElement;
	stylesNames: RichTextEditorContentStylesNames;
	compound: true;
}>;

export const RichTextEditorContent = factory<RichTextEditorContentFactory>(
	(_props) => {
		const props = useProps("RichTextEditorContent", null, _props);

		const {
			classNames,
			className,
			style,
			styles,
			vars,
			placeholder,
			editableProps,
			mod,
			...others
		} = props;

		const {
			getStyles,
			withTypographyStyles,
			withCodeHighlightStyles,
			unstyled,
			labels,
			sourceCodeMode,
			sourceCode,
			setSourceCode,
			invisibleCharactersVisible,
		} = useRichTextEditorContext();

		const stylesApiProps = { classNames, styles };

		const placeholderProps =
			placeholder && !sourceCodeMode
				? {
						"aria-placeholder": placeholder,
						placeholder: (
							<div {...getStyles("placeholder", stylesApiProps)}>
								{placeholder}
							</div>
						),
					}
				: {};

		return (
			<Typography
				unstyled={unstyled || !withTypographyStyles}
				{...getStyles("typography", stylesApiProps)}
			>
				<Box
					{...getStyles("content", { className, style, ...stylesApiProps })}
					mod={[
						{
							"code-highlight": withCodeHighlightStyles,
							"invisible-characters": invisibleCharactersVisible,
						},
						mod,
					]}
					{...others}
				>
					<RichTextPlugin
						contentEditable={
							<ContentEditable
								{...editableProps}
								{...placeholderProps}
								hidden={sourceCodeMode || editableProps?.hidden}
								className={
									editableProps?.className
										? `${classes.editable} ${editableProps.className}`
										: classes.editable
								}
							/>
						}
						ErrorBoundary={LexicalErrorBoundary}
					/>
					{sourceCodeMode && (
						<textarea
							{...getStyles("sourceCode", stylesApiProps)}
							aria-label={labels.sourceCodeInputLabel}
							spellCheck={false}
							value={sourceCode}
							onChange={(event) => setSourceCode(event.currentTarget.value)}
						/>
					)}
				</Box>
			</Typography>
		);
	},
);

RichTextEditorContent.classes = classes;

RichTextEditorContent.displayName = "RichTextEditorContent";
