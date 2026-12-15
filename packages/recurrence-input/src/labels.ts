import type { DayOfWeek } from "@mantine/dates";
import type {
	RecurrenceFrequency,
	RecurrenceMonthlyOn,
	RecurrenceRule,
	RecurrenceWeekdayPosition,
} from "./types.js";
import { sortMonthDays, sortNumbers } from "./utils/sort.js";
import { sortWeekdays } from "./utils/weekdays.js";

export interface RecurrenceSummaryContext {
	/** Labels with defaults applied */
	labels: RecurrenceInputLabels;

	/** First day of the week, used to order weekdays */
	firstDayOfWeek: DayOfWeek;

	/** Returns the weekday name in the current locale, `0` is Sunday */
	formatWeekday: (weekday: DayOfWeek) => string;

	/** Returns the month name in the current locale, `1` is January */
	formatMonth: (month: number) => string;

	/** Formats a `YYYY-MM-DD` date with `labels.dateFormat` in the current locale */
	formatDate: (date: string) => string;
}

export interface RecurrenceInputLabels {
	/** Label of the frequency select */
	frequency: string;
	/** Option and summary for `null` */
	none: string;
	daily: string;
	weekly: string;
	monthly: string;
	yearly: string;

	/** Label of the interval input */
	interval: string;
	/** Text after the interval input */
	intervalUnit: (frequency: RecurrenceFrequency, interval: number) => string;

	/** Label of the weekday buttons */
	weekdays: string;

	/** Label of the fields that pick a day within a month */
	on: string;
	/** Option that repeats on days of the month */
	day: string;
	/** Options that repeat on one weekday of the month */
	positions: Record<RecurrenceWeekdayPosition, string>;
	/** Accessible label of the day of the month buttons */
	daysOfMonth: string;
	/** Button for the last day of the month */
	lastDay: string;
	/** Accessible label of the weekday select */
	weekday: string;
	/** Option of the weekday select for any day from Monday to Friday */
	workday: string;
	/** Label of the month buttons */
	months: string;
	/** Hint for a day that some of the months do not have */
	skippedMonths: string;
	/** Hint for a yearly rule in one month, on a day that some years do not have */
	skippedYears: string;

	/** Label of the end select */
	ends: string;
	never: string;
	onDate: string;
	afterCount: string;
	/** Accessible label of the end date input */
	endDate: string;
	/** Accessible label of the number of occurrences input */
	count: string;
	/** Text after the number of occurrences input */
	countUnit: (count: number) => string;

	/** `dayjs` format for the end date */
	dateFormat: string;

	/** Summary of a valid rule that the editor cannot show */
	customRule: (value: string) => string;
	/** Summary of a value that is not a valid rule */
	invalidRule: (value: string) => string;
	/** Message above a valid rule that the editor cannot show */
	customRuleMessage: string;
	/** Message above a value that is not a valid rule */
	invalidRuleMessage: string;
	replaceRule: string;
	/** Placeholder of the frequency select while a rule is being replaced */
	replacePlaceholder: string;

	/** Accessible label of the clear button */
	clear: string;
	/** Accessible label of the modal close button */
	close: string;

	/** Returns the readable text for a rule */
	summary: (rule: RecurrenceRule, context: RecurrenceSummaryContext) => string;
}

const UNITS: Record<RecurrenceFrequency, string> = {
	daily: "day",
	weekly: "week",
	monthly: "month",
	yearly: "year",
};

function joinList(items: string[]): string {
	return items.length > 1
		? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
		: (items[0] ?? "");
}

function getOnText(
	on: RecurrenceMonthlyOn,
	{ labels, formatWeekday }: RecurrenceSummaryContext,
): string {
	if (on.type === "day") {
		const days = sortMonthDays(on.days).map((day) =>
			day === -1 ? "the last day" : String(day),
		);
		const count = on.days.filter((day) => day !== -1).length;
		const prefix = count === 0 ? "" : count === 1 ? "day " : "days ";

		return `${prefix}${joinList(days)}`;
	}

	const weekday =
		on.type === "workday"
			? labels.workday.toLowerCase()
			: formatWeekday(on.weekday);

	return `the ${labels.positions[on.position].toLowerCase()} ${weekday}`;
}

function getSummary(
	rule: RecurrenceRule,
	context: RecurrenceSummaryContext,
): string {
	const { labels, firstDayOfWeek, formatWeekday, formatMonth, formatDate } =
		context;

	let text =
		rule.interval === 1
			? labels[rule.frequency]
			: `Every ${rule.interval} ${labels.intervalUnit(rule.frequency, rule.interval)}`;

	if (rule.frequency === "weekly" && rule.weekdays.length > 0) {
		const weekdays = sortWeekdays(rule.weekdays, firstDayOfWeek);

		text += ` on ${joinList(weekdays.map(formatWeekday))}`;
	}

	if (rule.frequency === "monthly") {
		text += ` on ${getOnText(rule.on, context)}`;
	}

	if (rule.frequency === "yearly") {
		const months = joinList(sortNumbers(rule.months).map(formatMonth));

		text +=
			rule.on.type === "day" &&
			rule.months.length === 1 &&
			!rule.on.days.includes(-1)
				? ` on ${months} ${joinList(sortNumbers(rule.on.days).map(String))}`
				: ` on ${getOnText(rule.on, context)} of ${months}`;
	}

	if (rule.end.type === "date") {
		text += `, until ${formatDate(rule.end.date)}`;
	}

	if (rule.end.type === "count") {
		text += `, ${rule.end.count} ${rule.end.count === 1 ? "time" : "times"}`;
	}

	return text;
}

export const DEFAULT_RECURRENCE_INPUT_LABELS: RecurrenceInputLabels = {
	frequency: "Repeats",
	none: "Does not repeat",
	daily: "Daily",
	weekly: "Weekly",
	monthly: "Monthly",
	yearly: "Yearly",
	interval: "Every",
	intervalUnit: (frequency, interval) =>
		interval === 1 ? UNITS[frequency] : `${UNITS[frequency]}s`,
	weekdays: "On",
	on: "On",
	day: "Day",
	positions: {
		1: "First",
		2: "Second",
		3: "Third",
		4: "Fourth",
		5: "Fifth",
		[-1]: "Last",
	},
	daysOfMonth: "Days of the month",
	lastDay: "Last day",
	weekday: "Weekday",
	workday: "Weekday",
	months: "In",
	skippedMonths: "Skipped in months without that day",
	skippedYears: "Skipped in years without that day",
	ends: "Ends",
	never: "Never",
	onDate: "On date",
	afterCount: "After",
	endDate: "End date",
	count: "Number of occurrences",
	countUnit: (count) => (count === 1 ? "occurrence" : "occurrences"),
	dateFormat: "MMMM D, YYYY",
	customRule: (value) => `Custom rule: ${value}`,
	invalidRule: (value) => `Invalid rule: ${value}`,
	customRuleMessage: "This rule can't be edited here. It is kept as it is.",
	invalidRuleMessage: "This value isn't a valid rule. It is kept as it is.",
	replaceRule: "Replace rule",
	replacePlaceholder: "Pick a new rule",
	clear: "Clear",
	close: "Close",
	summary: getSummary,
};
