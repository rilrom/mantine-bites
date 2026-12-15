import {
	ActionIcon,
	ColorPicker,
	type ColorPickerProps,
	ColorSwatch,
	Group,
	Popover,
	type PopoverProps,
	SimpleGrid,
	Tooltip,
	useProps,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useState } from "react";
import type { RichTextEditorControlProps } from "../components/RichTextEditorControl.js";
import {
	CheckIcon,
	CircleOffIcon,
	ColorPickerIcon,
	PaletteIcon,
	XIcon,
} from "../icons.js";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import { BuiltInControl } from "./BuiltInControl.js";
import { setTextColor } from "./controls.js";

export interface RichTextEditorColorPickerControlProps
	extends RichTextEditorControlProps {
	/** Colors displayed in the palette, any valid CSS color */
	colors: string[];
	/** Props passed down to the `Popover` component */
	popoverProps?: Partial<PopoverProps>;
	/** Props passed down to the `ColorPicker` component */
	colorPickerProps?: Partial<ColorPickerProps>;
}

export function RichTextEditorColorPickerControl(
	props: RichTextEditorColorPickerControlProps,
) {
	const {
		colors,
		popoverProps,
		colorPickerProps,
		classNames,
		styles,
		onClick,
		...others
	} = useProps("RichTextEditorColorPickerControl", null, props);
	const { editor, state, labels, getStyles } = useRichTextEditorContext();
	const [opened, { open, close }] = useDisclosure(false);
	const [mode, setMode] = useState<"palette" | "colorPicker">("palette");
	const [value, setValue] = useState("");

	const stylesApiProps = { classNames, styles };

	const handleClose = () => {
		close();
		setMode("palette");
	};

	const apply = (color: string | null) => {
		setTextColor(editor, color);
		handleClose();
		editor.focus();
	};

	const iconProps = getStyles("controlIcon", stylesApiProps);

	const clearAction = (
		<ColorPickerAction
			label={labels.colorPickerClear}
			onClick={() => apply(null)}
		>
			<CircleOffIcon {...iconProps} />
		</ColorPickerAction>
	);

	return (
		<Popover
			trapFocus
			shadow="md"
			withinPortal
			position="bottom-end"
			{...popoverProps}
			opened={opened}
			onChange={(nextOpened) => {
				popoverProps?.onChange?.(nextOpened);

				if (!nextOpened) {
					handleClose();
				}
			}}
		>
			<Popover.Target>
				<BuiltInControl
					label={labels.colorPickerControlLabel}
					classNames={classNames}
					styles={styles}
					onClick={(event) => {
						if (opened) {
							handleClose();
						} else {
							setValue(state.color);
							open();
						}

						onClick?.(event);
					}}
					{...others}
				>
					<ColorSwatch
						color={state.color || "var(--mantine-color-text)"}
						size={14}
					/>
				</BuiltInControl>
			</Popover.Target>

			<Popover.Dropdown>
				{mode === "palette" ? (
					<SimpleGrid cols={7} spacing={2}>
						{colors.map((color) => (
							<ColorSwatch
								key={color}
								component="button"
								type="button"
								color={color}
								size={26}
								radius="xs"
								style={{ cursor: "pointer" }}
								title={labels.colorPickerColorLabel(color)}
								aria-label={labels.colorPickerColorLabel(color)}
								onClick={() => apply(color)}
							/>
						))}
					</SimpleGrid>
				) : (
					<ColorPicker
						value={value}
						onChange={setValue}
						{...colorPickerProps}
					/>
				)}

				<Group justify="flex-end" gap="xs" mt="sm">
					{mode === "palette" ? (
						<>
							<ColorPickerAction
								label={labels.colorPickerCancel}
								onClick={handleClose}
							>
								<XIcon {...iconProps} />
							</ColorPickerAction>
							{clearAction}
							<ColorPickerAction
								label={labels.colorPickerColorPicker}
								onClick={() => setMode("colorPicker")}
							>
								<ColorPickerIcon {...iconProps} />
							</ColorPickerAction>
						</>
					) : (
						<>
							{clearAction}
							<ColorPickerAction
								label={labels.colorPickerPalette}
								onClick={() => setMode("palette")}
							>
								<PaletteIcon {...iconProps} />
							</ColorPickerAction>
							<ColorPickerAction
								label={labels.colorPickerSave}
								onClick={() => apply(value || null)}
							>
								<CheckIcon {...iconProps} />
							</ColorPickerAction>
						</>
					)}
				</Group>
			</Popover.Dropdown>
		</Popover>
	);
}

interface ColorPickerActionProps {
	label: string;
	onClick: () => void;
	children: React.ReactNode;
}

function ColorPickerAction({
	label,
	onClick,
	children,
}: ColorPickerActionProps) {
	return (
		<Tooltip label={label} withinPortal zIndex={10000}>
			<ActionIcon variant="default" aria-label={label} onClick={onClick}>
				{children}
			</ActionIcon>
		</Tooltip>
	);
}

RichTextEditorColorPickerControl.displayName =
	"RichTextEditorColorPickerControl";
