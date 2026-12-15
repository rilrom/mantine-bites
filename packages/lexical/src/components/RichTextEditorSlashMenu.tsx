import {
	Combobox,
	type ComboboxProps,
	type CompoundStylesApiProps,
	type Factory,
	factory,
	useCombobox,
	useProps,
} from "@mantine/core";
import { useCallbackRef, useId, useIsomorphicEffect } from "@mantine/hooks";
import {
	BLUR_COMMAND,
	COMMAND_PRIORITY_CRITICAL,
	KEY_ARROW_DOWN_COMMAND,
	KEY_ARROW_UP_COMMAND,
	KEY_ENTER_COMMAND,
	KEY_ESCAPE_COMMAND,
	KEY_TAB_COMMAND,
	mergeRegister,
} from "lexical";
import { useEffect, useRef, useState } from "react";
import { useSlashMatch } from "../hooks/useSlashMatch.js";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import classes from "../RichTextEditor.module.css";
import {
	DEFAULT_SLASH_COMMANDS,
	type RichTextEditorSlashCommand,
} from "../slashCommands.js";
import { resolveLabel } from "../utils/resolveLabel.js";
import {
	$removeSlashMatch,
	getSlashRect,
	type SlashMatch,
} from "../utils/slashMatch.js";

export type RichTextEditorSlashMenuStylesNames =
	| "slashMenuDropdown"
	| "slashMenuOption"
	| "slashMenuOptionIcon"
	| "slashMenuOptionLabel";

export interface RichTextEditorSlashMenuProps
	extends CompoundStylesApiProps<RichTextEditorSlashMenuFactory> {
	/** Commands displayed in the menu, `DEFAULT_SLASH_COMMANDS` by default */
	commands?: RichTextEditorSlashCommand[];
	/** Props passed down to the `Combobox` component, the opened state is controlled by the menu */
	comboboxProps?: Partial<
		Omit<
			ComboboxProps,
			| "children"
			| "store"
			| "opened"
			| "onChange"
			| "onClose"
			| "onDismiss"
			| "onOptionSubmit"
			| "disabled"
			| "readOnly"
			| "resetSelectionOnOptionHover"
		>
	>;
}

export type RichTextEditorSlashMenuFactory = Factory<{
	props: RichTextEditorSlashMenuProps;
	stylesNames: RichTextEditorSlashMenuStylesNames;
	compound: true;
}>;

const defaultProps = {
	commands: DEFAULT_SLASH_COMMANDS,
} satisfies Partial<RichTextEditorSlashMenuProps>;

function matchesQuery(label: string, keywords: string[], query: string) {
	const search = query.trim().toLowerCase();
	return (
		label.toLowerCase().includes(search) ||
		keywords.some((keyword) => keyword.toLowerCase().startsWith(search))
	);
}

export const RichTextEditorSlashMenu = factory<RichTextEditorSlashMenuFactory>(
	(_props) => {
		const props = useProps("RichTextEditorSlashMenu", defaultProps, _props);
		const { commands, comboboxProps, classNames, styles } = props;
		const { editor, state, labels, getStyles, unstyled, sourceCodeMode } =
			useRichTextEditorContext();
		const { match, dismiss } = useSlashMatch(editor);
		const [selection, setSelection] = useState<{
			match: SlashMatch | null;
			index: number;
		}>({ match: null, index: 0 });
		const anchorRef = useRef<HTMLSpanElement>(null);
		const listId = useId();

		const stylesApiProps = { classNames, styles };

		const options =
			match && state.isEditable && !sourceCodeMode
				? editor.getEditorState().read(
						() =>
							commands
								.map((command) => ({
									command,
									label: resolveLabel(labels, command.label),
								}))
								.filter(
									({ command, label }) =>
										matchesQuery(label, command.keywords ?? [], match.query) &&
										!command.isDisabled?.(state, editor),
								),
						{ editor },
					)
				: [];

		const opened = options.length > 0;
		const selectedIndex =
			selection.match === match
				? Math.min(selection.index, options.length - 1)
				: 0;
		const selectedCommand = options[selectedIndex]?.command;
		const getOptionId = (command: RichTextEditorSlashCommand) =>
			`${listId}-${command.id}`;
		const selectedId = selectedCommand && getOptionId(selectedCommand);

		const store = useCombobox({
			opened,
			onOpenedChange: (value) => {
				if (!value) {
					dismiss();
				}
			},
		});

		const runCommand = (command: RichTextEditorSlashCommand) => {
			if (!match) {
				return;
			}

			editor.update(() => {
				$removeSlashMatch(match);
				command.operation(editor, state);
			});
		};

		const handleMove = useCallbackRef((event: KeyboardEvent, step: number) => {
			const index = (selectedIndex + step + options.length) % options.length;
			const command = options[index]?.command;
			event.preventDefault();
			setSelection({ match, index });

			if (command) {
				document
					.getElementById(getOptionId(command))
					?.scrollIntoView({ block: "nearest" });
			}

			return true;
		});

		const handleSubmit = useCallbackRef((event: KeyboardEvent | null) => {
			if (!selectedCommand || event?.shiftKey) {
				return false;
			}

			event?.preventDefault();
			runCommand(selectedCommand);
			return true;
		});

		const handleEscape = useCallbackRef((event: KeyboardEvent) => {
			event.preventDefault();
			dismiss();
			return true;
		});

		const handleBlur = useCallbackRef(() => {
			// The content is still the active element when the whole window loses focus.
			if (document.activeElement !== editor.getRootElement()) {
				dismiss();
			}

			return false;
		});

		useEffect(() => {
			if (!opened) {
				return;
			}

			return mergeRegister(
				editor.registerCommand(
					KEY_ARROW_DOWN_COMMAND,
					(event) => handleMove(event, 1),
					COMMAND_PRIORITY_CRITICAL,
				),
				editor.registerCommand(
					KEY_ARROW_UP_COMMAND,
					(event) => handleMove(event, -1),
					COMMAND_PRIORITY_CRITICAL,
				),
				editor.registerCommand(
					KEY_ENTER_COMMAND,
					handleSubmit,
					COMMAND_PRIORITY_CRITICAL,
				),
				editor.registerCommand(
					KEY_TAB_COMMAND,
					handleSubmit,
					COMMAND_PRIORITY_CRITICAL,
				),
				editor.registerCommand(
					KEY_ESCAPE_COMMAND,
					handleEscape,
					COMMAND_PRIORITY_CRITICAL,
				),
				editor.registerCommand(
					BLUR_COMMAND,
					handleBlur,
					COMMAND_PRIORITY_CRITICAL,
				),
			);
		}, [editor, opened, handleMove, handleSubmit, handleEscape, handleBlur]);

		useEffect(() => {
			const root = editor.getRootElement();

			if (!root || !selectedId) {
				return;
			}

			root.setAttribute("aria-controls", listId);
			root.setAttribute("aria-activedescendant", selectedId);
			// Mantine modals and drawers ignore Escape from elements with this attribute.
			root.setAttribute("data-mantine-stop-propagation", "true");

			return () => {
				root.removeAttribute("aria-controls");
				root.removeAttribute("aria-activedescendant");
				root.removeAttribute("data-mantine-stop-propagation");
			};
		}, [editor, listId, selectedId]);

		useIsomorphicEffect(() => {
			if (!opened || !match) {
				return;
			}

			const positionAnchor = () => {
				const anchor = anchorRef.current;
				const slash = getSlashRect(editor, match);

				if (!anchor || !slash) {
					return;
				}

				const current = anchor.getBoundingClientRect();
				anchor.style.left = `${anchor.offsetLeft + slash.left - current.left}px`;
				anchor.style.top = `${anchor.offsetTop + slash.top - current.top}px`;
				anchor.style.height = `${slash.height}px`;
			};

			positionAnchor();
			document.addEventListener("scroll", positionAnchor, true);
			window.addEventListener("resize", positionAnchor);

			return () => {
				document.removeEventListener("scroll", positionAnchor, true);
				window.removeEventListener("resize", positionAnchor);
			};
		}, [editor, match, opened]);

		return (
			<Combobox
				position="bottom-start"
				shadow="md"
				width={240}
				keepMounted={false}
				unstyled={unstyled}
				{...comboboxProps}
				store={store}
			>
				<Combobox.DropdownTarget>
					<span
						ref={anchorRef}
						aria-hidden
						style={{
							position: "absolute",
							top: 0,
							left: 0,
							width: 1,
							pointerEvents: "none",
						}}
					/>
				</Combobox.DropdownTarget>

				<Combobox.Dropdown
					onMouseDown={(event) => event.preventDefault()}
					{...getStyles("slashMenuDropdown", stylesApiProps)}
				>
					<Combobox.Options id={listId} aria-label={labels.slashMenuLabel}>
						{options.map(({ command, label }, index) => {
							const { icon: Icon } = command;

							return (
								<Combobox.Option
									key={command.id}
									id={getOptionId(command)}
									value={command.id}
									selected={index === selectedIndex}
									aria-selected={index === selectedIndex}
									onMouseMove={() => {
										if (index !== selectedIndex) {
											setSelection({ match, index });
										}
									}}
									onClick={() => runCommand(command)}
									{...getStyles("slashMenuOption", stylesApiProps)}
								>
									{Icon && (
										<Icon
											{...getStyles("slashMenuOptionIcon", stylesApiProps)}
										/>
									)}
									<span {...getStyles("slashMenuOptionLabel", stylesApiProps)}>
										{label}
									</span>
								</Combobox.Option>
							);
						})}
					</Combobox.Options>
				</Combobox.Dropdown>
			</Combobox>
		);
	},
);

RichTextEditorSlashMenu.classes = classes;

RichTextEditorSlashMenu.displayName = "RichTextEditorSlashMenu";
