import type { DayOfWeek } from "@mantine/dates";
import type {
	MonthlyRecurrenceRule,
	RecurrenceEnd,
	RecurrenceFrequency,
	RecurrenceMonthlyOn,
	RecurrenceRule,
	YearlyRecurrenceRule,
} from "../types.js";
import {
	addMonths,
	type DateParts,
	formatDateParts,
	getMaxDaysInMonth,
	getMinDaysInMonth,
	getTodayParts,
	getWeekday,
} from "./date.js";
import { MONDAY } from "./weekdays.js";

const DEFAULT_COUNT = 10;

const MONTHS_UNTIL_END: Record<RecurrenceFrequency, number> = {
	daily: 1,
	weekly: 3,
	monthly: 12,
	yearly: 60,
};

/** `WKST` is Monday when it is left out, so it is only needed when weeks are split on another day. */
function withWeekStart(
	rule: RecurrenceRule,
	firstDayOfWeek: DayOfWeek,
): RecurrenceRule {
	const isRelevant = rule.frequency === "weekly" && rule.interval > 1;

	if (isRelevant) {
		return rule.weekStart === undefined && firstDayOfWeek !== MONDAY
			? { ...rule, weekStart: firstDayOfWeek }
			: rule;
	}

	return rule.weekStart === firstDayOfWeek
		? { ...rule, weekStart: undefined }
		: rule;
}

function createRule(
	rule: RecurrenceRule | null,
	frequency: RecurrenceFrequency,
	start: DateParts,
): RecurrenceRule {
	const base = {
		interval: rule?.interval ?? 1,
		end: rule?.end ?? ({ type: "never" } satisfies RecurrenceEnd),
		weekStart: rule?.weekStart,
	};

	const on: RecurrenceMonthlyOn =
		rule && "on" in rule ? rule.on : { type: "day", days: [start.day] };

	switch (frequency) {
		case "daily":
			return { frequency, ...base };
		case "weekly":
			return { frequency, ...base, weekdays: [getWeekday(start)] };
		case "monthly":
			return { frequency, ...base, on };
		case "yearly":
			return withPossibleDays({
				frequency,
				...base,
				months: [start.month],
				on,
			});
	}
}

export function setFrequency(
	rule: RecurrenceRule | null,
	frequency: RecurrenceFrequency,
	start: DateParts,
	firstDayOfWeek: DayOfWeek,
): RecurrenceRule {
	return withWeekStart(createRule(rule, frequency, start), firstDayOfWeek);
}

export function setInterval(
	rule: RecurrenceRule,
	interval: number,
	firstDayOfWeek: DayOfWeek,
): RecurrenceRule {
	return withWeekStart({ ...rule, interval }, firstDayOfWeek);
}

export function getMaxDay(
	rule: MonthlyRecurrenceRule | YearlyRecurrenceRule,
): number {
	return rule.frequency === "yearly"
		? Math.max(...rule.months.map(getMaxDaysInMonth))
		: 31;
}

/** A day that none of the months have would parse as unsupported, so it is lowered to the last one. */
function withPossibleDays(rule: YearlyRecurrenceRule): YearlyRecurrenceRule {
	if (rule.on.type !== "day") {
		return rule;
	}

	const max = getMaxDay(rule);
	const days = rule.on.days.map((day) => Math.min(day, max));

	return { ...rule, on: { type: "day", days: [...new Set(days)] } };
}

export function setOn(
	rule: MonthlyRecurrenceRule | YearlyRecurrenceRule,
	on: RecurrenceMonthlyOn,
): MonthlyRecurrenceRule | YearlyRecurrenceRule {
	return rule.frequency === "yearly"
		? withPossibleDays({ ...rule, on })
		: { ...rule, on };
}

export function setMonths(
	rule: YearlyRecurrenceRule,
	months: number[],
): YearlyRecurrenceRule {
	return withPossibleDays({ ...rule, months });
}

/** Returns whether some of the selected months or years do not have a selected day. */
export function hasSkippedDays(
	rule: MonthlyRecurrenceRule | YearlyRecurrenceRule,
): boolean {
	const { on } = rule;

	if (on.type !== "day") {
		return on.type === "weekday" && on.position === 5;
	}

	const min =
		rule.frequency === "yearly"
			? Math.min(...rule.months.map(getMinDaysInMonth))
			: 28;

	return on.days.some((day) => day > min);
}

export function createEnd(
	type: RecurrenceEnd["type"],
	frequency: RecurrenceFrequency,
	start: DateParts,
): RecurrenceEnd {
	switch (type) {
		case "never":
			return { type };
		case "count":
			return { type, count: DEFAULT_COUNT };
		case "date": {
			const today = getTodayParts();
			const from =
				formatDateParts(start) > formatDateParts(today) ? start : today;

			return {
				type,
				date: formatDateParts(addMonths(from, MONTHS_UNTIL_END[frequency])),
			};
		}
	}
}
