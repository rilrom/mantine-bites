import type { DayOfWeek } from "@mantine/dates";
import { useId } from "@mantine/hooks";
import { useRecurrenceInputContext } from "../RecurrenceInput.context.js";
import type {
	MonthlyRecurrenceRule,
	RecurrenceMonthlyOn,
	RecurrenceWeekdayPosition,
	YearlyRecurrenceRule,
} from "../types.js";
import { getWeekday } from "../utils/date.js";
import {
	getMaxDay,
	hasSkippedDays,
	setMonths,
	setOn,
} from "../utils/editRecurrenceRule.js";
import { formatMonth, formatWeekday } from "../utils/getRecurrenceSummary.js";
import { getOrderedWeekdays } from "../utils/weekdays.js";
import { ControlSelect } from "./ControlSelect.js";
import { ToggleGroup } from "./ToggleGroup.js";

const POSITIONS: RecurrenceWeekdayPosition[] = [1, 2, 3, 4, 5, -1];

const DAY = "day";
const WORKDAY = "workday";

function getRange(length: number): number[] {
	return Array.from({ length }, (_, index) => index + 1);
}

export interface OnFieldProps {
	rule: MonthlyRecurrenceRule | YearlyRecurrenceRule;
	onChange: (rule: MonthlyRecurrenceRule | YearlyRecurrenceRule) => void;
}

export function OnField({ rule, onChange }: OnFieldProps) {
	const { getStyles, labels, locale, firstDayOfWeek, start } =
		useRecurrenceInputContext();
	const labelId = useId();
	const monthsId = useId();
	const hintId = useId();
	const { on } = rule;

	const isSkippable = hasSkippedDays(rule);
	const describedBy = isSkippable ? hintId : undefined;

	const handleOnChange = (next: RecurrenceMonthlyOn) =>
		onChange(setOn(rule, next));

	const handleModeChange = (mode: string | null) => {
		if (mode === DAY) {
			handleOnChange(
				on.type === "day" ? on : { type: "day", days: [start.day] },
			);
		} else if (mode) {
			const position = Number(mode) as RecurrenceWeekdayPosition;

			handleOnChange(
				on.type === "day"
					? { type: "weekday", position, weekday: getWeekday(start) }
					: { ...on, position },
			);
		}
	};

	return (
		<>
			{rule.frequency === "yearly" && (
				<div {...getStyles("field")}>
					<div {...getStyles("fieldLabel")} id={monthsId}>
						{labels.months}
					</div>
					<ToggleGroup
						groupSelector="months"
						itemSelector="month"
						columns={4}
						single={on.type === "workday"}
						aria-labelledby={monthsId}
						items={getRange(12).map((month) => ({
							value: month,
							label: formatMonth(month, locale, "MMM"),
							"aria-label": formatMonth(month, locale),
						}))}
						value={rule.months}
						onChange={(months) => onChange(setMonths(rule, months))}
					/>
				</div>
			)}

			<div {...getStyles("field")}>
				<div {...getStyles("fieldLabel")} id={labelId}>
					{labels.on}
				</div>

				{/* biome-ignore lint/a11y/useSemanticElements: A fieldset would bring its own border and legend layout. */}
				<div
					{...getStyles("row")}
					role="group"
					aria-labelledby={labelId}
					aria-describedby={describedBy}
				>
					<ControlSelect
						aria-label={labels.on}
						data={[
							{ value: DAY, label: labels.day },
							...POSITIONS.map((position) => ({
								value: String(position),
								label: labels.positions[position],
							})),
						]}
						value={on.type === "day" ? DAY : String(on.position)}
						onChange={handleModeChange}
					/>

					{on.type !== "day" && (
						<ControlSelect
							aria-label={labels.weekday}
							data={[
								...getOrderedWeekdays(firstDayOfWeek).map((weekday) => ({
									value: String(weekday),
									label: formatWeekday(weekday, locale),
								})),
								{
									value: WORKDAY,
									label: labels.workday,
									disabled:
										rule.frequency === "yearly" && rule.months.length > 1,
								},
							]}
							value={on.type === "workday" ? WORKDAY : String(on.weekday)}
							onChange={(value) =>
								handleOnChange(
									value === WORKDAY
										? { type: "workday", position: on.position }
										: {
												type: "weekday",
												position: on.position,
												weekday: Number(value) as DayOfWeek,
											},
								)
							}
						/>
					)}
				</div>

				{on.type === "day" && (
					<ToggleGroup
						groupSelector="days"
						itemSelector="day"
						columns={7}
						aria-label={labels.daysOfMonth}
						aria-describedby={describedBy}
						items={[
							...getRange(getMaxDay(rule)).map((day) => ({
								value: day,
								label: String(day),
							})),
							{ value: -1, label: labels.lastDay, mod: { "last-day": true } },
						]}
						value={on.days}
						onChange={(days) => handleOnChange({ type: "day", days })}
					/>
				)}

				{isSkippable && (
					<div {...getStyles("hint")} id={hintId}>
						{rule.frequency === "yearly" && rule.months.length === 1
							? labels.skippedYears
							: labels.skippedMonths}
					</div>
				)}
			</div>
		</>
	);
}
