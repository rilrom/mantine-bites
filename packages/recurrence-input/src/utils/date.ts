import type { DateStringValue, DayOfWeek } from "@mantine/dates";

export interface DateParts {
	year: number;
	month: number;
	day: number;
}

function getDaysInMonth(year: number, month: number): number {
	return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Returns the most days the month can have, so February is 29. */
export function getMaxDaysInMonth(month: number): number {
	return getDaysInMonth(2000, month);
}

/** Returns the fewest days the month can have, so February is 28. */
export function getMinDaysInMonth(month: number): number {
	return getDaysInMonth(2001, month);
}

function pad(value: number, length = 2): string {
	return String(value).padStart(length, "0");
}

export function formatDateParts({
	year,
	month,
	day,
}: DateParts): DateStringValue {
	return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

/** Reads the calendar date at the start of a date or date time string. */
export function parseDateParts(
	value: string | null | undefined,
): DateParts | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T ]|$)/.exec(value ?? "");

	if (!match) {
		return null;
	}

	const parts = {
		year: Number(match[1]),
		month: Number(match[2]),
		day: Number(match[3]),
	};

	return isRealDate(parts) ? parts : null;
}

function isRealDate({ year, month, day }: DateParts): boolean {
	return (
		year > 0 &&
		month >= 1 &&
		month <= 12 &&
		day >= 1 &&
		day <= getDaysInMonth(year, month)
	);
}

export function getTodayParts(): DateParts {
	const now = new Date();

	return {
		year: now.getFullYear(),
		month: now.getMonth() + 1,
		day: now.getDate(),
	};
}

export function getWeekday({ year, month, day }: DateParts): DayOfWeek {
	return new Date(Date.UTC(year, month - 1, day)).getUTCDay() as DayOfWeek;
}

export function addMonths(
	{ year, month, day }: DateParts,
	months: number,
): DateParts {
	const index = year * 12 + (month - 1) + months;
	const nextYear = Math.floor(index / 12);
	const nextMonth = (index % 12) + 1;

	return {
		year: nextYear,
		month: nextMonth,
		day: Math.min(day, getDaysInMonth(nextYear, nextMonth)),
	};
}
