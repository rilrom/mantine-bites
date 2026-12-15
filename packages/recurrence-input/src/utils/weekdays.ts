import type { DayOfWeek } from "@mantine/dates";

export const WEEKDAY_CODES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

export const MONDAY: DayOfWeek = 1;

export const WORKDAYS: DayOfWeek[] = [1, 2, 3, 4, 5];

export function getOrderedWeekdays(firstDayOfWeek: DayOfWeek): DayOfWeek[] {
	return Array.from(
		{ length: 7 },
		(_, index) => ((firstDayOfWeek + index) % 7) as DayOfWeek,
	);
}

export function sortWeekdays(
	weekdays: DayOfWeek[],
	firstDayOfWeek: DayOfWeek,
): DayOfWeek[] {
	return getOrderedWeekdays(firstDayOfWeek).filter((weekday) =>
		weekdays.includes(weekday),
	);
}
