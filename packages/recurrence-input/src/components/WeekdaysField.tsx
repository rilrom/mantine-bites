import { useId } from "@mantine/hooks";
import { useRecurrenceInputContext } from "../RecurrenceInput.context.js";
import type { WeeklyRecurrenceRule } from "../types.js";
import { formatWeekday } from "../utils/getRecurrenceSummary.js";
import { getOrderedWeekdays } from "../utils/weekdays.js";
import { ToggleGroup } from "./ToggleGroup.js";

export interface WeekdaysFieldProps {
	rule: WeeklyRecurrenceRule;
	onChange: (rule: WeeklyRecurrenceRule) => void;
}

export function WeekdaysField({ rule, onChange }: WeekdaysFieldProps) {
	const { getStyles, labels, locale, firstDayOfWeek } =
		useRecurrenceInputContext();
	const labelId = useId();

	return (
		<div {...getStyles("field")}>
			<div {...getStyles("fieldLabel")} id={labelId}>
				{labels.weekdays}
			</div>

			<ToggleGroup
				groupSelector="weekdays"
				itemSelector="weekday"
				columns={7}
				aria-labelledby={labelId}
				items={getOrderedWeekdays(firstDayOfWeek).map((weekday) => ({
					value: weekday,
					label: formatWeekday(weekday, locale, "dd"),
					"aria-label": formatWeekday(weekday, locale),
				}))}
				value={rule.weekdays}
				onChange={(weekdays) => onChange({ ...rule, weekdays })}
			/>
		</div>
	);
}
