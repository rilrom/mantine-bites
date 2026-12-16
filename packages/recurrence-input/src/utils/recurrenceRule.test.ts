import { RRule } from "rrule";
import type { RecurrenceRule } from "../types.js";
import { getRecurrenceSummary } from "./getRecurrenceSummary.js";
import { parseRecurrenceRule } from "./parseRecurrenceRule.js";
import { stringifyRecurrenceRule } from "./stringifyRecurrenceRule.js";

/** Expands a rule the way `@mantine/schedule` does, with local time stored as UTC. */
function getOccurrences(value: string, start: string, limit = 20): string[] {
	const options = RRule.parseString(value);
	options.dtstart = new Date(`${start}Z`);

	return new RRule(options)
		.all((_, index) => index < limit)
		.map((date) => date.toISOString().slice(0, 16));
}

const never = { type: "never" } as const;

const SUPPORTED: [value: string, rule: RecurrenceRule, summary: string][] = [
	["FREQ=DAILY", { frequency: "daily", interval: 1, end: never }, "Daily"],
	[
		"FREQ=DAILY;INTERVAL=3;COUNT=1",
		{ frequency: "daily", interval: 3, end: { type: "count", count: 1 } },
		"Every 3 days, 1 time",
	],
	[
		"FREQ=WEEKLY;BYDAY=MO,WE,SU",
		{ frequency: "weekly", interval: 1, end: never, weekdays: [1, 3, 0] },
		"Weekly on Monday, Wednesday and Sunday",
	],
	[
		"FREQ=WEEKLY;INTERVAL=2;BYDAY=SU;COUNT=5;WKST=SU",
		{
			frequency: "weekly",
			interval: 2,
			end: { type: "count", count: 5 },
			weekStart: 0,
			weekdays: [0],
		},
		"Every 2 weeks on Sunday, 5 times",
	],
	[
		"FREQ=MONTHLY;BYMONTHDAY=15",
		{
			frequency: "monthly",
			interval: 1,
			end: never,
			on: { type: "day", days: [15] },
		},
		"Monthly on day 15",
	],
	[
		"FREQ=MONTHLY;BYMONTHDAY=-1",
		{
			frequency: "monthly",
			interval: 1,
			end: never,
			on: { type: "day", days: [-1] },
		},
		"Monthly on the last day",
	],
	[
		"FREQ=MONTHLY;INTERVAL=2;BYDAY=3TU",
		{
			frequency: "monthly",
			interval: 2,
			end: never,
			on: { type: "weekday", position: 3, weekday: 2 },
		},
		"Every 2 months on the third Tuesday",
	],
	[
		"FREQ=MONTHLY;BYDAY=-1FR;UNTIL=20271231T235959",
		{
			frequency: "monthly",
			interval: 1,
			end: { type: "date", date: "2027-12-31", until: "20271231T235959" },
			on: { type: "weekday", position: -1, weekday: 5 },
		},
		"Monthly on the last Friday, until December 31, 2027",
	],
	[
		"FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=29",
		{
			frequency: "yearly",
			interval: 1,
			end: never,
			months: [2],
			on: { type: "day", days: [29] },
		},
		"Yearly on February 29",
	],
	[
		"FREQ=YEARLY;INTERVAL=4;BYMONTH=11;BYDAY=4TH",
		{
			frequency: "yearly",
			interval: 4,
			end: never,
			months: [11],
			on: { type: "weekday", position: 4, weekday: 4 },
		},
		"Every 4 years on the fourth Thursday of November",
	],
	[
		"FREQ=MONTHLY;BYMONTHDAY=1,15",
		{
			frequency: "monthly",
			interval: 1,
			end: never,
			on: { type: "day", days: [1, 15] },
		},
		"Monthly on days 1 and 15",
	],
	[
		"FREQ=MONTHLY;BYMONTHDAY=15,-1",
		{
			frequency: "monthly",
			interval: 1,
			end: never,
			on: { type: "day", days: [15, -1] },
		},
		"Monthly on day 15 and the last day",
	],
	[
		"FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1",
		{
			frequency: "monthly",
			interval: 1,
			end: never,
			on: { type: "workday", position: -1 },
		},
		"Monthly on the last weekday",
	],
	[
		"FREQ=YEARLY;BYMONTH=3;BYMONTHDAY=1,15",
		{
			frequency: "yearly",
			interval: 1,
			end: never,
			months: [3],
			on: { type: "day", days: [1, 15] },
		},
		"Yearly on March 1 and 15",
	],
	[
		"FREQ=YEARLY;BYMONTH=3,9;BYMONTHDAY=1",
		{
			frequency: "yearly",
			interval: 1,
			end: never,
			months: [3, 9],
			on: { type: "day", days: [1] },
		},
		"Yearly on day 1 of March and September",
	],
	[
		"FREQ=YEARLY;BYMONTH=3,9;BYDAY=-1FR",
		{
			frequency: "yearly",
			interval: 1,
			end: never,
			months: [3, 9],
			on: { type: "weekday", position: -1, weekday: 5 },
		},
		"Yearly on the last Friday of March and September",
	],
	[
		"FREQ=YEARLY;INTERVAL=2;BYMONTH=12;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1",
		{
			frequency: "yearly",
			interval: 2,
			end: never,
			months: [12],
			on: { type: "workday", position: -1 },
		},
		"Every 2 years on the last weekday of December",
	],
];

const UNSUPPORTED = [
	"FREQ=HOURLY",
	"FREQ=DAILY;INTERVAL=2;BYDAY=MO,TU",
	"FREQ=DAILY;BYDAY=MO;BYMONTH=6",
	"FREQ=DAILY;BYHOUR=9,17",
	"FREQ=WEEKLY;BYDAY=MO;BYMONTH=6",
	"FREQ=MONTHLY;BYMONTHDAY=-2",
	"FREQ=MONTHLY;BYMONTHDAY=1,-2",
	"FREQ=MONTHLY;BYMONTHDAY=13;BYDAY=FR",
	"FREQ=MONTHLY;BYDAY=FR",
	"FREQ=MONTHLY;BYDAY=1MO,3MO",
	"FREQ=MONTHLY;BYDAY=-2FR",
	"FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR",
	"FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=1,-1",
	"FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-2",
	"FREQ=MONTHLY;BYDAY=1MO,TU,WE,TH,FR;BYSETPOS=1",
	"FREQ=MONTHLY;BYDAY=MO,WE;BYSETPOS=1",
	"FREQ=YEARLY;BYMONTH=3,9;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1",
	"FREQ=YEARLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1",
	"FREQ=YEARLY;BYMONTH=3,9;BYDAY=FR;BYSETPOS=-1",
	"FREQ=YEARLY;BYMONTH=4,6;BYMONTHDAY=31",
	"FREQ=YEARLY;BYMONTHDAY=1",
	"FREQ=YEARLY;BYDAY=20MO",
	"FREQ=YEARLY;BYWEEKNO=20;BYDAY=MO",
	"FREQ=YEARLY;BYYEARDAY=100",
	"FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=30",
	"DTSTART:20260101T090000\nRRULE:FREQ=DAILY",
	"RRULE:FREQ=DAILY\nEXDATE:20260102T090000",
];

const INVALID = [
	"hello",
	"INTERVAL=2",
	"FREQ=FORTNIGHTLY",
	"FREQ=DAILY;",
	"FREQ=DAILY;FREQ=WEEKLY",
	"FREQ=DAILY;INTERVAL=0",
	"FREQ=DAILY;INTERVAL=-1",
	"FREQ=DAILY;COUNT=0",
	"FREQ=DAILY;COUNT=2;UNTIL=20261231",
	"FREQ=DAILY;UNTIL=20260231",
	"FREQ=DAILY;UNTIL=2026-12-31",
	"FREQ=WEEKLY;BYDAY=XX",
	"FREQ=WEEKLY;BYDAY=1MO",
	"FREQ=MONTHLY;BYMONTHDAY=32",
	"FREQ=MONTHLY;BYMONTHDAY=0",
	"FREQ=DAILY;FOO=1",
	"DTSTART:20260101T090000",
];

describe("parseRecurrenceRule", () => {
	it.each(SUPPORTED)("reads %s", (value, rule) => {
		expect(parseRecurrenceRule(value)).toEqual({ status: "supported", rule });
	});

	it.each(UNSUPPORTED)("reports %j as unsupported", (value) => {
		expect(parseRecurrenceRule(value)).toEqual({ status: "unsupported" });
	});

	it.each(INVALID)("reports %j as invalid", (value) => {
		expect(parseRecurrenceRule(value)).toEqual({ status: "invalid" });
	});

	it("accepts a prefix, lower case, and spaces around the rule", () => {
		expect(parseRecurrenceRule(" rrule:freq=daily;interval=2\n")).toEqual(
			parseRecurrenceRule("FREQ=DAILY;INTERVAL=2"),
		);
	});

	it("reads one weekday with BYSETPOS as a weekday of the month", () => {
		expect(parseRecurrenceRule("FREQ=MONTHLY;BYDAY=FR;BYSETPOS=-1")).toEqual(
			parseRecurrenceRule("FREQ=MONTHLY;BYDAY=-1FR"),
		);
	});

	it.each([
		"BYDAY=MO,TU,WE,TH,FR",
		"BYDAY=SA,SU;COUNT=5",
		"BYDAY=MO;UNTIL=20270131T235959",
	])("reads daily %s as a weekly rule with the same dates", (parts) => {
		const daily = `FREQ=DAILY;${parts}`;
		const weekly = `FREQ=WEEKLY;${parts}`;

		expect(parseRecurrenceRule(daily)).toEqual(parseRecurrenceRule(weekly));
		expect(getOccurrences(daily, "2026-12-16T09:00")).toEqual(
			getOccurrences(weekly, "2026-12-16T09:00"),
		);
	});

	it.each([
		["FREQ=WEEKLY", "FREQ=WEEKLY;BYDAY=TU"],
		["FREQ=MONTHLY", "FREQ=MONTHLY;BYMONTHDAY=15"],
		["FREQ=YEARLY", "FREQ=YEARLY;BYMONTH=12;BYMONTHDAY=15"],
		["FREQ=YEARLY;BYMONTH=3", "FREQ=YEARLY;BYMONTH=3;BYMONTHDAY=15"],
	])("fills in %s from the start date", (implied, explicit) => {
		const startDate = "2026-12-15 09:00:00";

		expect(parseRecurrenceRule(implied)).toEqual({ status: "unsupported" });
		expect(parseRecurrenceRule(implied, { startDate })).toEqual(
			parseRecurrenceRule(explicit),
		);
		expect(getOccurrences(implied, "2026-12-15T09:00")).toEqual(
			getOccurrences(explicit, "2026-12-15T09:00"),
		);
	});
});

describe("stringifyRecurrenceRule", () => {
	it.each(SUPPORTED)("round trips %s", (value, rule) => {
		expect(stringifyRecurrenceRule(rule)).toBe(value);
	});

	it.each(SUPPORTED)("writes %s so that rrule can expand it", (value) => {
		expect(getOccurrences(value, "2026-12-01T09:00").length).toBeGreaterThan(0);
	});

	it("expands the last weekday and several months as the summary says", () => {
		expect(
			getOccurrences(
				"FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1",
				"2027-01-01T09:00",
				2,
			),
		).toEqual(["2027-01-29T09:00", "2027-02-26T09:00"]);
		expect(
			getOccurrences(
				"FREQ=YEARLY;BYMONTH=12;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1",
				"2027-01-01T09:00",
				2,
			),
		).toEqual(["2027-12-31T09:00", "2028-12-29T09:00"]);
		expect(
			getOccurrences(
				"FREQ=YEARLY;BYMONTH=3,9;BYDAY=-1FR",
				"2027-01-01T09:00",
				3,
			),
		).toEqual(["2027-03-26T09:00", "2027-09-24T09:00", "2028-03-31T09:00"]);
	});

	it("sorts and keeps the last day after the other days", () => {
		expect(
			stringifyRecurrenceRule({
				frequency: "yearly",
				interval: 1,
				end: never,
				months: [12, 2],
				on: { type: "day", days: [-1, 15, 2] },
			}),
		).toBe("FREQ=YEARLY;BYMONTH=2,12;BYMONTHDAY=2,15,-1");
	});

	it("keeps events on the end date, whatever their time", () => {
		const value = stringifyRecurrenceRule({
			frequency: "daily",
			interval: 1,
			end: { type: "date", date: "2026-12-31" },
		});

		expect(value).toBe("FREQ=DAILY;UNTIL=20261231T235959");
		expect(getOccurrences(value, "2026-12-30T00:00")).toEqual([
			"2026-12-30T00:00",
			"2026-12-31T00:00",
		]);
		expect(getOccurrences(value, "2026-12-30T23:30")).toEqual([
			"2026-12-30T23:30",
			"2026-12-31T23:30",
		]);
	});

	it.each(["20261231", "20261231T170000", "20261231T235959Z"])(
		"keeps UNTIL=%s as written until the date changes",
		(until) => {
			const value = `FREQ=DAILY;UNTIL=${until}`;
			const parsed = parseRecurrenceRule(value);

			if (parsed.status !== "supported" || parsed.rule.end.type !== "date") {
				throw new Error("Expected a rule with an end date");
			}

			expect(parsed.rule.end.date).toBe("2026-12-31");
			expect(stringifyRecurrenceRule(parsed.rule)).toBe(value);
			expect(
				stringifyRecurrenceRule({
					...parsed.rule,
					end: { ...parsed.rule.end, date: "2027-01-01" },
				}),
			).toBe("FREQ=DAILY;UNTIL=20270101T235959");
		},
	);

	it.each([
		["2026-12-31", "20261231T235959\r\nATTACH:https://example.com"],
		["2026-12-31", "20261231;COUNT=5"],
		["2026-12-31\r\nATTACH:https://example.com", undefined],
	])("writes a clean UNTIL for date %j and until %j", (date, until) => {
		expect(
			stringifyRecurrenceRule({
				frequency: "daily",
				interval: 1,
				end: { type: "date", date, until },
			}),
		).toBe("FREQ=DAILY;UNTIL=20261231T235959");
	});

	it("drops line breaks inside a malformed end date", () => {
		expect(
			stringifyRecurrenceRule({
				frequency: "daily",
				interval: 1,
				end: { type: "date", date: "2026\r\nX:Y" },
			}),
		).not.toMatch(/[\r\n:]/);
	});

	it("keeps the week start, which changes the dates of a rule", () => {
		const start = "2026-12-15T09:00";
		const sunday = "FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,SU;WKST=SU";
		const parsed = parseRecurrenceRule(sunday);

		if (parsed.status !== "supported") {
			throw new Error("Expected a supported rule");
		}

		expect(stringifyRecurrenceRule(parsed.rule)).toBe(sunday);
		expect(getOccurrences(sunday, start)).not.toEqual(
			getOccurrences("FREQ=WEEKLY;INTERVAL=2;BYDAY=TU,SU", start),
		);
	});
});

describe("getRecurrenceSummary", () => {
	it.each(SUPPORTED)("describes %s", (value, _rule, summary) => {
		expect(getRecurrenceSummary(value)).toBe(summary);
	});

	it("describes empty, unsupported, and invalid values", () => {
		expect(getRecurrenceSummary(null)).toBe("Does not repeat");
		expect(getRecurrenceSummary("FREQ=HOURLY")).toBe(
			"Custom rule: FREQ=HOURLY",
		);
		expect(getRecurrenceSummary("hello")).toBe("Invalid rule: hello");
	});

	it("orders weekdays by the first day of the week", () => {
		expect(
			getRecurrenceSummary("FREQ=WEEKLY;BYDAY=MO,SU", { firstDayOfWeek: 0 }),
		).toBe("Weekly on Sunday and Monday");
	});

	it("lets labels.summary write the whole text", () => {
		expect(
			getRecurrenceSummary("FREQ=WEEKLY;INTERVAL=2;BYDAY=MO", {
				labels: {
					summary: (rule, { formatWeekday }) =>
						rule.frequency === "weekly"
							? `Toutes les ${rule.interval} semaines (${rule.weekdays.map(formatWeekday)})`
							: "",
				},
			}),
		).toBe("Toutes les 2 semaines (Monday)");
	});
});
