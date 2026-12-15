import type { DateStringValue, DayOfWeek } from "@mantine/dates";

export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly";

/** Occurrence of a weekday within a month, `-1` is the last one */
export type RecurrenceWeekdayPosition = 1 | 2 | 3 | 4 | 5 | -1;

export type RecurrenceMonthlyOn =
	| {
			type: "day";
			/** Days of the month from `1` to `31`, `-1` is the last day */
			days: number[];
	  }
	| {
			type: "weekday";
			position: RecurrenceWeekdayPosition;
			/** Day of the week, `0` is Sunday */
			weekday: DayOfWeek;
	  }
	| {
			/** Occurrence of any day from Monday to Friday, such as the last one of the month */
			type: "workday";
			position: RecurrenceWeekdayPosition;
	  };

export type RecurrenceEnd =
	| { type: "never" }
	| {
			type: "date";
			/** Last day of the rule in `YYYY-MM-DD` format */
			date: DateStringValue;
			/** Exact `UNTIL` text of a parsed rule, reused in the output while it still matches `date` */
			until?: string;
	  }
	| { type: "count"; count: number };

export interface RecurrenceRuleBase {
	/** Number of days, weeks, months, or years between repeats, at least `1` */
	interval: number;

	/** When the rule stops repeating */
	end: RecurrenceEnd;

	/** `WKST` part of the rule, decides where weeks split when a weekly rule has an interval above `1` */
	weekStart?: DayOfWeek;
}

export interface DailyRecurrenceRule extends RecurrenceRuleBase {
	frequency: "daily";
}

export interface WeeklyRecurrenceRule extends RecurrenceRuleBase {
	frequency: "weekly";
	/** Days of the week, `0` is Sunday */
	weekdays: DayOfWeek[];
}

export interface MonthlyRecurrenceRule extends RecurrenceRuleBase {
	frequency: "monthly";
	on: RecurrenceMonthlyOn;
}

export interface YearlyRecurrenceRule extends RecurrenceRuleBase {
	frequency: "yearly";
	/** Months from `1` to `12`, only one when `on.type` is `workday` because `BYSETPOS` counts across the whole year */
	months: number[];
	on: RecurrenceMonthlyOn;
}

export type RecurrenceRule =
	| DailyRecurrenceRule
	| WeeklyRecurrenceRule
	| MonthlyRecurrenceRule
	| YearlyRecurrenceRule;

export type ParsedRecurrenceRule =
	| { status: "supported"; rule: RecurrenceRule }
	| { status: "unsupported" }
	| { status: "invalid" };
