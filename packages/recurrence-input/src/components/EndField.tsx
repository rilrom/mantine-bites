import type { MantineSize } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useId } from "@mantine/hooks";
import dayjs from "dayjs";
import { useRecurrenceInputContext } from "../RecurrenceInput.context.js";
import type { RecurrenceEnd, RecurrenceRule } from "../types.js";
import { createEnd } from "../utils/editRecurrenceRule.js";
import { ControlSelect } from "./ControlSelect.js";
import { NumericInput } from "./NumericInput.js";

export interface EndFieldProps {
	rule: RecurrenceRule;
	onChange: (rule: RecurrenceRule) => void;
}

export function EndField({ rule, onChange }: EndFieldProps) {
	const {
		getStyles,
		labels,
		locale,
		firstDayOfWeek,
		start,
		minDate,
		withinPortal,
		controlProps,
	} = useRecurrenceInputContext();
	const labelId = useId();
	const unitId = useId();
	const { end } = rule;

	const setEnd = (next: RecurrenceEnd) => onChange({ ...rule, end: next });

	return (
		<div {...getStyles("field")}>
			<div {...getStyles("fieldLabel")} id={labelId}>
				{labels.ends}
			</div>

			{/* biome-ignore lint/a11y/useSemanticElements: A fieldset would bring its own border and legend layout. */}
			<div {...getStyles("row")} role="group" aria-labelledby={labelId}>
				<ControlSelect
					aria-label={labels.ends}
					data={[
						{ value: "never", label: labels.never },
						{ value: "date", label: labels.onDate },
						{ value: "count", label: labels.afterCount },
					]}
					value={end.type}
					onChange={(type) => {
						if (type && type !== end.type) {
							setEnd(
								createEnd(type as RecurrenceEnd["type"], rule.frequency, start),
							);
						}
					}}
				/>

				{end.type === "date" && (
					<DatePickerInput
						{...controlProps}
						{...getStyles("dateInput")}
						size={controlProps.size as MantineSize}
						aria-label={`${labels.endDate}, ${dayjs(end.date).locale(locale).format(labels.dateFormat)}`}
						value={end.date}
						onChange={(date) => {
							if (date) {
								setEnd({ ...end, date });
							}
						}}
						minDate={minDate}
						valueFormat={labels.dateFormat}
						locale={locale}
						firstDayOfWeek={firstDayOfWeek}
						popoverProps={{ withinPortal, returnFocus: true }}
					/>
				)}

				{end.type === "count" && (
					<>
						<NumericInput
							aria-label={labels.count}
							aria-describedby={unitId}
							value={end.count}
							onChange={(count) => setEnd({ type: "count", count })}
						/>
						<span {...getStyles("unit")} id={unitId}>
							{labels.countUnit(end.count)}
						</span>
					</>
				)}
			</div>
		</div>
	);
}
