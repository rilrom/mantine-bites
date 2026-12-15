import type { DayOfWeek } from "@mantine/dates";
import type {
	ParsedRecurrenceRule,
	RecurrenceEnd,
	RecurrenceMonthlyOn,
	RecurrenceRuleBase,
	RecurrenceWeekdayPosition,
} from "../types.js";
import {
	type DateParts,
	getMaxDaysInMonth,
	getWeekday,
	parseDateParts,
} from "./date.js";
import { WEEKDAY_CODES, WORKDAYS } from "./weekdays.js";

export interface ParseRecurrenceRuleOptions {
	/** First day of the event in `YYYY-MM-DD` format, fills in the weekday, day, or month that a rule such as `FREQ=WEEKLY` leaves out */
	startDate?: string | null;
}

const INVALID: ParsedRecurrenceRule = { status: "invalid" };
const UNSUPPORTED: ParsedRecurrenceRule = { status: "unsupported" };

const FREQUENCIES = [
	"SECONDLY",
	"MINUTELY",
	"HOURLY",
	"DAILY",
	"WEEKLY",
	"MONTHLY",
	"YEARLY",
];

const NUMBER_LISTS: Record<string, { max: number; min: number }> = {
	BYSECOND: { min: 0, max: 60 },
	BYMINUTE: { min: 0, max: 59 },
	BYHOUR: { min: 0, max: 23 },
	BYMONTHDAY: { min: -31, max: 31 },
	BYYEARDAY: { min: -366, max: 366 },
	BYWEEKNO: { min: -53, max: 53 },
	BYMONTH: { min: 1, max: 12 },
	BYSETPOS: { min: -366, max: 366 },
};

/** These come from RFC 7529 and from the `rrule` library. */
const EXTENSION_PARTS = ["RSCALE", "SKIP", "DTSTART", "TZID", "BYEASTER"];

const ICALENDAR_LINE = /^(RRULE|EXRULE|DTSTART|DTEND|RDATE|EXDATE)[:;]/i;

export const UNTIL_PATTERN =
	/^(\d{4})(\d{2})(\d{2})(?:T([01]\d|2[0-3])([0-5]\d)([0-5]\d|60)Z?)?$/;

function parsePositiveInteger(value: string): number | null {
	if (!/^\d{1,9}$/.test(value)) {
		return null;
	}

	return Number(value) || null;
}

function parseNumberList(
	value: string,
	{ min, max }: { min: number; max: number },
): number[] | null {
	const items = value.split(",");

	if (!items.every((item) => /^[+-]?\d{1,3}$/.test(item))) {
		return null;
	}

	const numbers = items.map(Number);
	const allowsZero = min === 0;

	return numbers.every(
		(item) => item >= min && item <= max && (allowsZero || item !== 0),
	)
		? numbers
		: null;
}

interface WeekdayItem {
	position: number | null;
	weekday: DayOfWeek;
}

function parseWeekdayList(value: string): WeekdayItem[] | null {
	const items: WeekdayItem[] = [];

	for (const item of value.split(",")) {
		const match = /^([+-]?\d{1,2})?(SU|MO|TU|WE|TH|FR|SA)$/.exec(item);

		if (!match) {
			return null;
		}

		const position = match[1] === undefined ? null : Number(match[1]);

		if (position !== null && (position === 0 || Math.abs(position) > 53)) {
			return null;
		}

		items.push({
			position,
			weekday: WEEKDAY_CODES.indexOf(match[2] ?? "") as DayOfWeek,
		});
	}

	return items;
}

/** The date is read as written, because schedule ignores the time zone of `UNTIL` too. */
function parseUntil(value: string): RecurrenceEnd | null {
	const match = UNTIL_PATTERN.exec(value);

	if (!match) {
		return null;
	}

	const date = `${match[1]}-${match[2]}-${match[3]}`;

	return parseDateParts(date) ? { type: "date", date, until: value } : null;
}

function isWeekdayPosition(value: number): value is RecurrenceWeekdayPosition {
	return value === -1 || (value >= 1 && value <= 5);
}

function isWorkdays(items: WeekdayItem[]): boolean {
	const weekdays = new Set(items.map((item) => item.weekday));

	return (
		weekdays.size === WORKDAYS.length &&
		WORKDAYS.every((weekday) => weekdays.has(weekday))
	);
}

/** Returns `null` when the controls cannot show the parts. */
function getMonthlyOn(
	monthDays: number[] | undefined,
	weekdays: WeekdayItem[] | undefined,
	setPositions: number[] | undefined,
	start: DateParts | null,
): RecurrenceMonthlyOn | null {
	if (monthDays && !weekdays && !setPositions) {
		return monthDays.every((day) => day >= -1)
			? { type: "day", days: [...new Set(monthDays)] }
			: null;
	}

	if (weekdays && !monthDays) {
		const item = weekdays[0];
		const hasPosition = weekdays.some(({ position }) => position !== null);

		if (!item || (setPositions && (setPositions.length !== 1 || hasPosition))) {
			return null;
		}

		const position = item.position ?? setPositions?.[0];

		if (position === undefined || !isWeekdayPosition(position)) {
			return null;
		}

		if (weekdays.length === 1) {
			return { type: "weekday", position, weekday: item.weekday };
		}

		return setPositions && isWorkdays(weekdays)
			? { type: "workday", position }
			: null;
	}

	return start && !monthDays && !weekdays && !setPositions
		? { type: "day", days: [start.day] }
		: null;
}

/**
 * Reads an RFC 5545 `RRULE` string.
 * `unsupported` means the rule is valid but cannot be shown in the editor.
 */
export function parseRecurrenceRule(
	value: string,
	{ startDate }: ParseRecurrenceRuleOptions = {},
): ParsedRecurrenceRule {
	const trimmed = value.trim();
	const lines = trimmed.split(/\r?\n/);

	if (lines.length > 1) {
		return lines.every((line) => ICALENDAR_LINE.test(line)) &&
			lines.some((line) => /^RRULE:/i.test(line))
			? UNSUPPORTED
			: INVALID;
	}

	const parts = new Map<string, string>();

	for (const part of trimmed
		.replace(/^RRULE:/i, "")
		.toUpperCase()
		.split(";")) {
		const [key = "", text = "", ...rest] = part.split("=");

		if (!key || !text || rest.length > 0 || parts.has(key)) {
			return INVALID;
		}

		parts.set(key, text);
	}

	const frequency = parts.get("FREQ") ?? "";

	if (!FREQUENCIES.includes(frequency)) {
		return INVALID;
	}

	if (parts.has("COUNT") && parts.has("UNTIL")) {
		return INVALID;
	}

	const base: RecurrenceRuleBase = { interval: 1, end: { type: "never" } };
	const lists = new Map<string, number[]>();
	let weekdays: WeekdayItem[] | undefined;
	let hasExtension = false;

	for (const [key, text] of parts) {
		const range = NUMBER_LISTS[key];

		if (range) {
			const list = parseNumberList(text, range);

			if (!list) {
				return INVALID;
			}

			lists.set(key, list);
		} else if (key === "INTERVAL") {
			const interval = parsePositiveInteger(text);

			if (!interval) {
				return INVALID;
			}

			base.interval = interval;
		} else if (key === "COUNT") {
			const count = parsePositiveInteger(text);

			if (!count) {
				return INVALID;
			}

			base.end = { type: "count", count };
		} else if (key === "UNTIL") {
			const end = parseUntil(text);

			if (!end) {
				return INVALID;
			}

			base.end = end;
		} else if (key === "WKST") {
			if (!WEEKDAY_CODES.includes(text)) {
				return INVALID;
			}

			base.weekStart = WEEKDAY_CODES.indexOf(text) as DayOfWeek;
		} else if (key === "BYDAY") {
			const list = parseWeekdayList(text);

			if (!list) {
				return INVALID;
			}

			weekdays = list;
		} else if (EXTENSION_PARTS.includes(key)) {
			hasExtension = true;
		} else if (key !== "FREQ") {
			return INVALID;
		}
	}

	if (
		weekdays?.some((item) => item.position !== null) &&
		frequency !== "MONTHLY" &&
		frequency !== "YEARLY"
	) {
		return INVALID;
	}

	if (hasExtension) {
		return UNSUPPORTED;
	}

	const start = parseDateParts(startDate);
	const listKeys = [...lists.keys()];

	if (frequency === "DAILY" && !weekdays) {
		return listKeys.length === 0
			? { status: "supported", rule: { frequency: "daily", ...base } }
			: UNSUPPORTED;
	}

	// Every day limited to some weekdays has the same dates as every week on those weekdays.
	if (
		frequency === "WEEKLY" ||
		(frequency === "DAILY" && base.interval === 1)
	) {
		const days = weekdays
			? [...new Set(weekdays.map((item) => item.weekday))]
			: start && [getWeekday(start)];

		return listKeys.length === 0 && days
			? {
					status: "supported",
					rule: { frequency: "weekly", ...base, weekdays: days },
				}
			: UNSUPPORTED;
	}

	const on = getMonthlyOn(
		lists.get("BYMONTHDAY"),
		weekdays,
		lists.get("BYSETPOS"),
		start,
	);

	if (frequency === "MONTHLY") {
		return on &&
			listKeys.every((key) => key === "BYMONTHDAY" || key === "BYSETPOS")
			? { status: "supported", rule: { frequency: "monthly", ...base, on } }
			: UNSUPPORTED;
	}

	if (frequency === "YEARLY") {
		const isImplied = !weekdays && listKeys.length === 0;
		const months = [
			...new Set(
				lists.get("BYMONTH") ?? (isImplied && start ? [start.month] : []),
			),
		];
		const maxDay = Math.max(...months.map(getMaxDaysInMonth));

		if (
			!on ||
			months.length === 0 ||
			// BYSETPOS counts across all months of the year, not within each one.
			(lists.has("BYSETPOS") && months.length > 1) ||
			(on.type === "day" && on.days.some((day) => day > maxDay)) ||
			!listKeys.every((key) =>
				["BYMONTH", "BYMONTHDAY", "BYSETPOS"].includes(key),
			)
		) {
			return UNSUPPORTED;
		}

		return {
			status: "supported",
			rule: { frequency: "yearly", ...base, months, on },
		};
	}

	return UNSUPPORTED;
}
