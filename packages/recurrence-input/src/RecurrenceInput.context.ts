import {
	createSafeContext,
	type GetStylesApi,
	type MantineRadius,
	type MantineSize,
} from "@mantine/core";
import type { DateStringValue, DayOfWeek } from "@mantine/dates";
import type { RecurrenceInputLabels } from "./labels.js";
import type { RecurrenceInputFactory } from "./RecurrenceInput.js";
import type { DateParts } from "./utils/date.js";

export interface RecurrenceInputContextValue {
	getStyles: GetStylesApi<RecurrenceInputFactory>;
	labels: RecurrenceInputLabels;
	locale: string;
	firstDayOfWeek: DayOfWeek;
	start: DateParts;
	minDate: DateStringValue | undefined;
	withinPortal: boolean;
	controlProps: {
		size: MantineSize | (string & {}) | undefined;
		radius: MantineRadius | undefined;
		attributes: Record<"root" | "input", Record<string, boolean>> | undefined;
	};
}

export const [RecurrenceInputContext, useRecurrenceInputContext] =
	createSafeContext<RecurrenceInputContextValue>(
		"RecurrenceInput component was not found in tree",
	);
