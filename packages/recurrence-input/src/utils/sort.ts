export function sortNumbers(values: number[]): number[] {
	return [...values].sort((a, b) => a - b);
}

/** Puts `-1`, the last day of the month, after the other days. */
export function sortMonthDays(days: number[]): number[] {
	return sortNumbers(days).sort((a, b) => Number(a < 0) - Number(b < 0));
}
