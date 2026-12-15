import { ActionIcon, useDirection } from "@mantine/core";
import { type KeyboardEvent, useState } from "react";
import { useRecurrenceInputContext } from "../RecurrenceInput.context.js";

export interface ToggleGroupItem<T extends number> {
	value: T;
	label: string;
	"aria-label"?: string;
	mod?: Record<string, boolean>;
}

export interface ToggleGroupProps<T extends number> {
	items: ToggleGroupItem<T>[];
	value: T[];
	onChange: (value: T[]) => void;
	columns: number;
	/** Selects the clicked item instead of adding it, `false` by default */
	single?: boolean;
	groupSelector: "weekdays" | "days" | "months";
	itemSelector: "weekday" | "day" | "month";
	"aria-label"?: string;
	"aria-labelledby"?: string;
	"aria-describedby"?: string;
}

/** The grid drops columns when it is narrow, and its computed style lists one size per rendered column. */
function getRenderedColumns(group: Element | null, fallback: number): number {
	if (!group) {
		return fallback;
	}

	const { length } = getComputedStyle(group).gridTemplateColumns.split(" ");

	return length > 1 ? length : fallback;
}

export function ToggleGroup<T extends number>({
	items,
	value,
	onChange,
	columns,
	single,
	groupSelector,
	itemSelector,
	...others
}: ToggleGroupProps<T>) {
	const { getStyles, controlProps } = useRecurrenceInputContext();
	const { size = "sm", radius, attributes } = controlProps;
	const { dir } = useDirection();
	const [focusedValue, setFocusedValue] = useState<T | null>(null);

	const tabbableItem =
		items.find((item) => item.value === focusedValue) ??
		items.find((item) => value.includes(item.value)) ??
		items[0];

	const handleKeyDown = (
		event: KeyboardEvent<HTMLButtonElement>,
		index: number,
	) => {
		const group = event.currentTarget.parentElement;
		const renderedColumns = getRenderedColumns(group, columns);
		const forward = dir === "rtl" ? -1 : 1;
		const offsets: Record<string, number> = {
			ArrowLeft: -forward,
			ArrowRight: forward,
			ArrowUp: -renderedColumns,
			ArrowDown: renderedColumns,
		};
		const offset = offsets[event.key];

		if (offset === undefined) {
			return;
		}

		event.preventDefault();

		(group?.children[index + offset] as HTMLElement | undefined)?.focus();
	};

	return (
		// biome-ignore lint/a11y/useSemanticElements: A fieldset would bring its own border and legend layout.
		<div {...getStyles(groupSelector)} role="group" {...others}>
			{items.map((item, index) => {
				const selected = value.includes(item.value);
				const isLastSelected = selected && value.length === 1;

				return (
					<ActionIcon
						key={item.value}
						{...getStyles(itemSelector)}
						variant={selected ? "filled" : "default"}
						size={`input-${size}`}
						radius={radius}
						attributes={attributes}
						aria-label={item["aria-label"]}
						aria-pressed={selected}
						aria-disabled={isLastSelected || undefined}
						tabIndex={item === tabbableItem ? 0 : -1}
						mod={{ ...item.mod, selected }}
						onFocus={() => setFocusedValue(item.value)}
						onKeyDown={(event) => handleKeyDown(event, index)}
						onClick={() => {
							if (isLastSelected) {
								return;
							}

							if (single) {
								onChange([item.value]);
								return;
							}

							onChange(
								selected
									? value.filter((current) => current !== item.value)
									: [...value, item.value],
							);
						}}
					>
						{item.label}
					</ActionIcon>
				);
			})}
		</div>
	);
}
