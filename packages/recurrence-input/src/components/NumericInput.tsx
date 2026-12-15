import { NumberInput, type NumberInputProps } from "@mantine/core";
import { useState } from "react";
import { useRecurrenceInputContext } from "../RecurrenceInput.context.js";

export interface NumericInputProps
	extends Omit<NumberInputProps, "value" | "onChange"> {
	value: number;
	onChange: (value: number) => void;
}

export function NumericInput({
	value,
	max = Math.max(999, value),
	onChange,
	...others
}: NumericInputProps) {
	const { getStyles, controlProps } = useRecurrenceInputContext();
	const [isEmpty, setIsEmpty] = useState(false);

	return (
		<NumberInput
			{...controlProps}
			{...getStyles("numberInput")}
			value={isEmpty ? "" : value}
			onChange={(next) => {
				const number = Number(next);

				setIsEmpty(next === "");

				if (number >= 1 && number !== value) {
					onChange(number);
				}
			}}
			onBlur={() => setIsEmpty(false)}
			min={1}
			max={max}
			startValue={1}
			clampBehavior="strict"
			allowDecimal={false}
			allowNegative={false}
			{...others}
		/>
	);
}
