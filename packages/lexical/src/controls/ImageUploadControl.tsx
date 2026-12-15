import { getPeerDependencyFromEditor } from "@lexical/extension";
import {
	type CompoundStylesApiProps,
	type Factory,
	factory,
	useProps,
	useResolvedStylesApi,
} from "@mantine/core";
import { useRef } from "react";
import { ImageExtension } from "../extensions/ImageExtension.js";
import { PhotoIcon } from "../icons.js";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import classes from "../RichTextEditor.module.css";
import { UPLOAD_IMAGES_COMMAND } from "../utils/image.js";
import { BuiltInControl } from "./BuiltInControl.js";
import type { RichTextEditorControlBaseProps } from "./createControl.js";

export type RichTextEditorImageUploadControlStylesNames = "control";

export interface RichTextEditorImageUploadControlProps
	extends Omit<
			RichTextEditorControlBaseProps,
			"classNames" | "styles" | "vars"
		>,
		CompoundStylesApiProps<RichTextEditorImageUploadControlFactory> {
	/** Accepted file types, `'image/*'` by default */
	accept?: string;
}

export type RichTextEditorImageUploadControlFactory = Factory<{
	props: RichTextEditorImageUploadControlProps;
	ref: HTMLButtonElement;
	stylesNames: RichTextEditorImageUploadControlStylesNames;
	compound: true;
}>;

const defaultProps = {
	accept: "image/*",
} satisfies Partial<RichTextEditorImageUploadControlProps>;

export const RichTextEditorImageUploadControl =
	factory<RichTextEditorImageUploadControlFactory>((_props) => {
		const props = useProps(
			"RichTextEditorImageUploadControl",
			defaultProps,
			_props,
		);
		const {
			icon: Icon = PhotoIcon,
			accept,
			disabled,
			classNames,
			styles,
			vars,
			onClick,
			...others
		} = props;
		const { editor, labels, getStyles } = useRichTextEditorContext();
		const images = getPeerDependencyFromEditor<typeof ImageExtension>(
			editor,
			ImageExtension.name,
		);
		const inputRef = useRef<HTMLInputElement>(null);

		const { resolvedClassNames, resolvedStyles } =
			useResolvedStylesApi<RichTextEditorImageUploadControlFactory>({
				classNames,
				styles,
				props,
			});

		return (
			<>
				<BuiltInControl
					label={labels.imageUploadControlLabel}
					disabled={disabled || !images?.config.onImageUpload}
					classNames={resolvedClassNames}
					styles={resolvedStyles}
					onClick={(event) => {
						onClick?.(event);

						if (event.defaultPrevented) {
							return;
						}

						inputRef.current?.click();
					}}
					{...others}
				>
					<Icon {...getStyles("controlIcon", { classNames, styles })} />
				</BuiltInControl>
				<input
					ref={inputRef}
					type="file"
					accept={accept}
					hidden
					tabIndex={-1}
					aria-hidden
					onChange={(event) => {
						const files = Array.from(event.currentTarget.files ?? []);
						event.currentTarget.value = "";
						editor.dispatchCommand(UPLOAD_IMAGES_COMMAND, files);
					}}
				/>
			</>
		);
	});

RichTextEditorImageUploadControl.classes = classes;

RichTextEditorImageUploadControl.displayName =
	"RichTextEditorImageUploadControl";
