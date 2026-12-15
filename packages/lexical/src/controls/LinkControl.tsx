import { getPeerDependencyFromEditor } from "@lexical/extension";
import {
	$createLinkNode,
	$isLinkNode,
	LinkExtension,
	LinkNode,
	TOGGLE_LINK_COMMAND,
} from "@lexical/link";
import { $findMatchingParent } from "@lexical/utils";
import {
	Button,
	type CompoundStylesApiProps,
	type Factory,
	factory,
	Popover,
	type PopoverProps,
	TextInput,
	Tooltip,
	UnstyledButton,
	useProps,
	useResolvedStylesApi,
} from "@mantine/core";
import { useCallbackRef, useDisclosure, useWindowEvent } from "@mantine/hooks";
import {
	$createTextNode,
	$getSelection,
	$isRangeSelection,
	COMMAND_PRIORITY_NORMAL,
	CONTROL_OR_META,
	isExactShortcutMatch,
	KEY_DOWN_COMMAND,
} from "lexical";
import { useEffect, useState } from "react";
import { ExternalLinkIcon, LinkIcon } from "../icons.js";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import classes from "../RichTextEditor.module.css";
import { BuiltInControl } from "./BuiltInControl.js";
import type { RichTextEditorControlBaseProps } from "./createControl.js";

export type RichTextEditorLinkControlStylesNames =
	| "control"
	| "linkEditor"
	| "linkEditorDropdown"
	| "linkEditorSave"
	| "linkEditorInput"
	| "linkEditorExternalControl";

export interface RichTextEditorLinkControlProps
	extends Omit<
			RichTextEditorControlBaseProps,
			"classNames" | "styles" | "vars"
		>,
		CompoundStylesApiProps<RichTextEditorLinkControlFactory> {
	/** Props passed down to the `Popover` component */
	popoverProps?: Partial<PopoverProps>;
	/** Determines whether tooltips are disabled, `false` by default */
	disableTooltips?: boolean;
	/** Initial state of the "open in new tab" toggle for new links, `false` by default */
	initialExternal?: boolean;
	/** Determines whether `mod + K` opens the link editor, `true` by default */
	withHotkey?: boolean;
}

export type RichTextEditorLinkControlFactory = Factory<{
	props: RichTextEditorLinkControlProps;
	ref: HTMLButtonElement;
	stylesNames: RichTextEditorLinkControlStylesNames;
	compound: true;
}>;

const defaultProps = {
	initialExternal: false,
	withHotkey: true,
} satisfies Partial<RichTextEditorLinkControlProps>;

export const RichTextEditorLinkControl =
	factory<RichTextEditorLinkControlFactory>((_props) => {
		const props = useProps("RichTextEditorLinkControl", defaultProps, _props);
		const {
			icon: Icon = LinkIcon,
			popoverProps,
			disableTooltips,
			initialExternal,
			withHotkey,
			classNames,
			styles,
			vars,
			disabled,
			onClick,
			...others
		} = props;
		const { editor, state, labels, getStyles, sourceCodeMode } =
			useRichTextEditorContext();
		const [opened, { open, close }] = useDisclosure(false);
		const [url, setUrl] = useState("");
		const [external, setExternal] = useState(initialExternal);

		const stylesApiProps = { classNames, styles };
		const available = editor.hasNodes([LinkNode]);
		const linkConfig = getPeerDependencyFromEditor<typeof LinkExtension>(
			editor,
			LinkExtension.name,
		)?.output;

		const handleOpen = () => {
			if (!available || disabled || !state.isEditable || sourceCodeMode) {
				return;
			}

			setUrl(state.link?.url ?? "");
			setExternal(
				state.link
					? state.link.target === "_blank"
					: initialExternal ||
							linkConfig?.attributes.peek()?.target === "_blank",
			);
			open();
		};

		const handleClose = () => {
			close();
			editor.focus();
		};

		const save = () => {
			const value = url.trim();
			const defaults = linkConfig?.attributes.peek();
			const validateUrl = linkConfig?.validateUrl.peek();
			const defaultTarget =
				defaults?.target === "_blank" ? null : (defaults?.target ?? null);
			const attributes = {
				...defaults,
				target: external ? "_blank" : defaultTarget,
				rel: defaults?.rel ?? (external ? "noopener noreferrer" : null),
			};

			editor.update(() => {
				const selection = $getSelection();

				if (
					value !== "" &&
					(!validateUrl || validateUrl(value)) &&
					$isRangeSelection(selection) &&
					selection.isCollapsed() &&
					!$findMatchingParent(selection.anchor.getNode(), $isLinkNode)
				) {
					const link = $createLinkNode(value, attributes);
					link.append($createTextNode(value));
					selection.insertNodes([link]);
					return;
				}

				editor.dispatchCommand(
					TOGGLE_LINK_COMMAND,
					value === "" ? null : { url: value, ...attributes },
				);
			});

			handleClose();
		};

		const openFromHotkey = useCallbackRef(handleOpen);

		useWindowEvent("edit-link", openFromHotkey);

		const { resolvedClassNames, resolvedStyles } =
			useResolvedStylesApi<RichTextEditorLinkControlFactory>({
				classNames,
				styles,
				props,
			});

		useEffect(() => {
			if (!withHotkey) {
				return;
			}

			return editor.registerCommand(
				KEY_DOWN_COMMAND,
				(event) => {
					if (isExactShortcutMatch(event, "k", CONTROL_OR_META)) {
						event.preventDefault();
						openFromHotkey();
						return true;
					}

					return false;
				},
				COMMAND_PRIORITY_NORMAL,
			);
		}, [editor, withHotkey, openFromHotkey]);

		const externalLabel = external
			? labels.linkEditorExternalLink
			: labels.linkEditorInternalLink;

		return (
			<Popover
				trapFocus
				shadow="md"
				withinPortal
				{...popoverProps}
				opened={opened}
				onChange={(value) => {
					popoverProps?.onChange?.(value);

					if (!value) {
						handleClose();
					}
				}}
			>
				<Popover.Target>
					<BuiltInControl
						label={labels.linkControlLabel}
						active={state.link !== null}
						disabled={disabled || !available}
						classNames={resolvedClassNames}
						styles={resolvedStyles}
						onClick={(event) => {
							if (opened) {
								handleClose();
							} else {
								handleOpen();
							}

							onClick?.(event);
						}}
						{...others}
					>
						<Icon {...getStyles("controlIcon", stylesApiProps)} />
					</BuiltInControl>
				</Popover.Target>

				<Popover.Dropdown {...getStyles("linkEditorDropdown", stylesApiProps)}>
					<div {...getStyles("linkEditor", stylesApiProps)}>
						<TextInput
							aria-label={labels.linkEditorInputLabel}
							placeholder={labels.linkEditorInputPlaceholder}
							type="url"
							value={url}
							onChange={(event) => setUrl(event.currentTarget.value)}
							onKeyDown={(event) => {
								if (event.key === "Enter") {
									event.preventDefault();
									save();
								}
							}}
							classNames={{
								input: getStyles("linkEditorInput", stylesApiProps).className,
							}}
							rightSection={
								<Tooltip
									label={externalLabel}
									events={{ hover: true, focus: true, touch: true }}
									withinPortal
									withArrow
									disabled={disableTooltips}
									zIndex={10000}
								>
									<UnstyledButton
										aria-label={externalLabel}
										aria-pressed={external}
										onClick={() => setExternal((value) => !value)}
										mod={{ active: external }}
										{...getStyles("linkEditorExternalControl", stylesApiProps)}
									>
										<ExternalLinkIcon
											{...getStyles("controlIcon", stylesApiProps)}
										/>
									</UnstyledButton>
								</Tooltip>
							}
						/>

						<Button
							variant="default"
							onClick={save}
							{...getStyles("linkEditorSave", stylesApiProps)}
						>
							{labels.linkEditorSave}
						</Button>
					</div>
				</Popover.Dropdown>
			</Popover>
		);
	});

RichTextEditorLinkControl.classes = classes;

RichTextEditorLinkControl.displayName = "RichTextEditorLinkControl";
