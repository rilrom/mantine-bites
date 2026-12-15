import { INSERT_TABLE_COMMAND, TableNode } from "@lexical/table";
import {
	Box,
	type CompoundStylesApiProps,
	type Factory,
	factory,
	Popover,
	type PopoverProps,
	UnstyledButton,
	useProps,
	useResolvedStylesApi,
} from "@mantine/core";
import { clamp, useDisclosure } from "@mantine/hooks";
import { $getRoot, $getSelection } from "lexical";
import { useRef, useState } from "react";
import { TablePlusIcon } from "../icons.js";
import { useRichTextEditorContext } from "../RichTextEditor.context.js";
import classes from "../RichTextEditor.module.css";
import { BuiltInControl } from "./BuiltInControl.js";
import type { RichTextEditorControlBaseProps } from "./createControl.js";

export type RichTextEditorTableInsertControlStylesNames =
	| "control"
	| "tableInsertDropdown"
	| "tableInsertGrid"
	| "tableInsertCell"
	| "tableInsertLabel";

export interface RichTextEditorTableInsertControlProps
	extends Omit<
			RichTextEditorControlBaseProps,
			"classNames" | "styles" | "vars"
		>,
		CompoundStylesApiProps<RichTextEditorTableInsertControlFactory> {
	/** Maximum number of columns that can be selected in the grid, `10` by default */
	maxColumns?: number;
	/** Maximum number of rows that can be selected in the grid, `10` by default */
	maxRows?: number;
	/** Determines whether the inserted table has a header row, `true` by default */
	withHeaderRow?: boolean;
	/** Props passed down to the `Popover` component, `opened` and `onChange` are controlled by the control */
	popoverProps?: Partial<Omit<PopoverProps, "opened" | "onChange">>;
}

export type RichTextEditorTableInsertControlFactory = Factory<{
	props: RichTextEditorTableInsertControlProps;
	ref: HTMLButtonElement;
	stylesNames: RichTextEditorTableInsertControlStylesNames;
	compound: true;
}>;

const defaultProps = {
	maxColumns: 10,
	maxRows: 10,
	withHeaderRow: true,
} satisfies Partial<RichTextEditorTableInsertControlProps>;

const ARROW_KEYS: Record<string, [columns: number, rows: number]> = {
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
};

const NO_SELECTION = { columns: 0, rows: 0 };

interface TableInsertGridProps
	extends CompoundStylesApiProps<RichTextEditorTableInsertControlFactory> {
	maxColumns: number;
	maxRows: number;
	selected: typeof NO_SELECTION;
	onSelect: (selected: typeof NO_SELECTION) => void;
	onInsert: (columns: number, rows: number) => void;
}

function TableInsertGrid({
	maxColumns,
	maxRows,
	selected,
	onSelect,
	onInsert,
	classNames,
	styles,
}: TableInsertGridProps) {
	const { labels, getStyles } = useRichTextEditorContext();
	const gridRef = useRef<HTMLDivElement>(null);
	const stylesApiProps = { classNames, styles };
	const cellProps = getStyles("tableInsertCell", stylesApiProps);

	const focusCell = (columns: number, rows: number) => {
		const index = (rows - 1) * maxColumns + columns - 1;
		const cell = gridRef.current?.children[index];

		if (cell instanceof HTMLElement) {
			cell.focus();
		}
	};

	const focused = {
		columns: Math.max(selected.columns, 1),
		rows: Math.max(selected.rows, 1),
	};

	const cells = [];

	for (let row = 1; row <= maxRows; row += 1) {
		for (let column = 1; column <= maxColumns; column += 1) {
			const active = column <= selected.columns && row <= selected.rows;
			const tabbable = column === focused.columns && row === focused.rows;

			cells.push(
				<UnstyledButton
					key={`${row}-${column}`}
					data-active={active || undefined}
					aria-label={labels.tableInsertLabel(column, row)}
					tabIndex={tabbable ? 0 : -1}
					onMouseEnter={() => onSelect({ columns: column, rows: row })}
					onFocus={() => onSelect({ columns: column, rows: row })}
					onClick={() => onInsert(column, row)}
					onKeyDown={(event) => {
						const offset = ARROW_KEYS[event.key];

						if (offset) {
							event.preventDefault();
							focusCell(
								clamp(column + offset[0], 1, maxColumns),
								clamp(row + offset[1], 1, maxRows),
							);
						}
					}}
					{...cellProps}
				/>,
			);
		}
	}

	return (
		<>
			<Box
				ref={gridRef}
				{...getStyles("tableInsertGrid", {
					...stylesApiProps,
					style: { "--rte-table-insert-columns": maxColumns },
				})}
				onMouseLeave={() => onSelect(NO_SELECTION)}
			>
				{cells}
			</Box>
			<div {...getStyles("tableInsertLabel", stylesApiProps)}>
				{selected.columns > 0
					? labels.tableInsertLabel(selected.columns, selected.rows)
					: labels.tableInsertControlLabel}
			</div>
		</>
	);
}

export const RichTextEditorTableInsertControl =
	factory<RichTextEditorTableInsertControlFactory>((_props) => {
		const props = useProps(
			"RichTextEditorTableInsertControl",
			defaultProps,
			_props,
		);
		const {
			icon: Icon = TablePlusIcon,
			maxColumns,
			maxRows,
			withHeaderRow,
			popoverProps,
			disabled,
			classNames,
			styles,
			vars,
			onClick,
			...others
		} = props;
		const { editor, state, labels, getStyles } = useRichTextEditorContext();
		const [opened, { open, close }] = useDisclosure(false);
		const [selected, setSelected] = useState(NO_SELECTION);

		const stylesApiProps = { classNames, styles };

		const { resolvedClassNames, resolvedStyles } =
			useResolvedStylesApi<RichTextEditorTableInsertControlFactory>({
				classNames,
				styles,
				props,
			});

		const handleClose = () => {
			close();
			setSelected(NO_SELECTION);
		};

		const insertTable = (columns: number, rows: number) => {
			editor.update(() => {
				if ($getSelection() === null) {
					$getRoot().selectEnd();
				}

				editor.dispatchCommand(INSERT_TABLE_COMMAND, {
					columns: String(columns),
					rows: String(rows),
					includeHeaders: withHeaderRow
						? { rows: true, columns: false }
						: false,
				});
			});
			handleClose();
			editor.focus();
		};

		return (
			<Popover
				trapFocus
				shadow="md"
				position="bottom-end"
				withinPortal
				{...popoverProps}
				opened={opened}
				onChange={(value) => {
					if (!value) {
						handleClose();
					}
				}}
			>
				<Popover.Target>
					<BuiltInControl
						label={labels.tableInsertControlLabel}
						active={opened}
						disabled={
							disabled || state.inTable || !editor.hasNodes([TableNode])
						}
						classNames={resolvedClassNames}
						styles={resolvedStyles}
						onClick={(event) => {
							onClick?.(event);

							if (event.defaultPrevented) {
								return;
							}

							if (opened) {
								handleClose();
							} else {
								open();
							}
						}}
						{...others}
					>
						<Icon {...getStyles("controlIcon", stylesApiProps)} />
					</BuiltInControl>
				</Popover.Target>

				<Popover.Dropdown {...getStyles("tableInsertDropdown", stylesApiProps)}>
					<TableInsertGrid
						maxColumns={maxColumns}
						maxRows={maxRows}
						selected={selected}
						onSelect={setSelected}
						onInsert={insertTable}
						{...stylesApiProps}
					/>
				</Popover.Dropdown>
			</Popover>
		);
	});

RichTextEditorTableInsertControl.classes = classes;

RichTextEditorTableInsertControl.displayName =
	"RichTextEditorTableInsertControl";
