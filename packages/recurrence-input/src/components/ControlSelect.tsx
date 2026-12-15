import { Select, type SelectProps } from "@mantine/core";
import type { Ref } from "react";
import { useRecurrenceInputContext } from "../RecurrenceInput.context.js";

export interface ControlSelectProps extends SelectProps {
	ref?: Ref<HTMLInputElement>;
}

export function ControlSelect(props: ControlSelectProps) {
	const { getStyles, controlProps, withinPortal } = useRecurrenceInputContext();

	return (
		<Select
			{...controlProps}
			{...getStyles("select")}
			allowDeselect={false}
			comboboxProps={{ withinPortal }}
			{...props}
		/>
	);
}
