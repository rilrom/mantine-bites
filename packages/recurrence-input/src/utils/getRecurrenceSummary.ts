import type { DayOfWeek } from "@mantine/dates";
import dayjs from "dayjs";
import {
	DEFAULT_RECURRENCE_INPUT_LABELS,
	type RecurrenceInputLabels,
} from "../labels.js";
import {
	type ParseRecurrenceRuleOptions,
	parseRecurrenceRule,
} from "./parseRecurrenceRule.js";
import { MONDAY } from "./weekdays.js";

export interface RecurrenceSummaryOptions extends ParseRecurrenceRuleOptions {
	/** Text overrides, merged with the English defaults */
	labels?: Partial<RecurrenceInputLabels>;

	/** `dayjs` locale for weekday names, month names, and dates, `'en'` by default */
	locale?: string;

	/** First day of the week, used to order weekdays, `1` by default */
	firstDayOfWeek?: DayOfWeek;
}

export function formatWeekday(
	weekday: DayOfWeek,
	locale: string,
	format = "dddd",
): string {
	return dayjs().locale(locale).day(weekday).format(format);
}

export function formatMonth(
	month: number,
	locale: string,
	format = "MMMM",
): string {
	return dayjs(new Date(2000, month - 1, 1))
		.locale(locale)
		.format(format);
}

/** Returns readable text for an `RRULE` string. */
export function getRecurrenceSummary(
	value: string | null | undefined,
	{
		labels: labelOverrides,
		locale = "en",
		firstDayOfWeek = MONDAY,
		startDate,
	}: RecurrenceSummaryOptions = {},
): string {
	const labels = { ...DEFAULT_RECURRENCE_INPUT_LABELS, ...labelOverrides };

	if (!value) {
		return labels.none;
	}

	const parsed = parseRecurrenceRule(value, { startDate });

	if (parsed.status === "unsupported") {
		return labels.customRule(value);
	}

	if (parsed.status === "invalid") {
		return labels.invalidRule(value);
	}

	return labels.summary(parsed.rule, {
		labels,
		firstDayOfWeek,
		formatWeekday: (weekday) => formatWeekday(weekday, locale),
		formatMonth: (month) => formatMonth(month, locale),
		formatDate: (date) => dayjs(date).locale(locale).format(labels.dateFormat),
	});
}
