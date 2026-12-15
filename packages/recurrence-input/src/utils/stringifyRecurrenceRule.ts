import type { DayOfWeek } from "@mantine/dates";
import type {
	RecurrenceEnd,
	RecurrenceMonthlyOn,
	RecurrenceRule,
} from "../types.js";
import { UNTIL_PATTERN } from "./parseRecurrenceRule.js";
import { sortMonthDays, sortNumbers } from "./sort.js";
import { MONDAY, sortWeekdays, WEEKDAY_CODES, WORKDAYS } from "./weekdays.js";

function getWeekdayCodes(weekdays: DayOfWeek[]): string {
	return sortWeekdays(weekdays, MONDAY)
		.map((weekday) => WEEKDAY_CODES[weekday])
		.join(",");
}

function getOnPart(on: RecurrenceMonthlyOn): string {
	switch (on.type) {
		case "day":
			return `BYMONTHDAY=${sortMonthDays(on.days).join(",")}`;
		case "weekday":
			return `BYDAY=${on.position}${WEEKDAY_CODES[on.weekday]}`;
		case "workday":
			return `BYDAY=${getWeekdayCodes(WORKDAYS)};BYSETPOS=${on.position}`;
	}
}

/** Schedule reads a date without a time as midnight, which would leave out events later on the last day. */
function getUntil({ date, until }: Extract<RecurrenceEnd, { type: "date" }>) {
	const digits = date.slice(0, 10).replace(/\D/g, "");

	return until?.startsWith(digits) && UNTIL_PATTERN.test(until)
		? until
		: `${digits}T235959`;
}

/** Returns a bare RFC 5545 rule, without the `RRULE:` prefix. */
export function stringifyRecurrenceRule(rule: RecurrenceRule): string {
	const parts = [`FREQ=${rule.frequency.toUpperCase()}`];

	if (rule.interval > 1) {
		parts.push(`INTERVAL=${rule.interval}`);
	}

	if (rule.frequency === "weekly" && rule.weekdays.length > 0) {
		parts.push(`BYDAY=${getWeekdayCodes(rule.weekdays)}`);
	}

	if (rule.frequency === "yearly") {
		parts.push(`BYMONTH=${sortNumbers(rule.months).join(",")}`);
	}

	if (rule.frequency === "monthly" || rule.frequency === "yearly") {
		parts.push(getOnPart(rule.on));
	}

	if (rule.end.type === "count") {
		parts.push(`COUNT=${rule.end.count}`);
	}

	if (rule.end.type === "date") {
		parts.push(`UNTIL=${getUntil(rule.end)}`);
	}

	if (rule.weekStart !== undefined) {
		parts.push(`WKST=${WEEKDAY_CODES[rule.weekStart]}`);
	}

	return parts.join(";");
}
