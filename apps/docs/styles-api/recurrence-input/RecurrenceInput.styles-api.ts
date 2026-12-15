import type { RecurrenceInputFactory } from "@mantine-bites/recurrence-input";
import type { StylesApiData } from "../../components/styles-api.types";

export const RecurrenceInputStylesApi: StylesApiData<RecurrenceInputFactory> = {
	selectors: {
		root: "Root element, wraps the label, description, error, and input.",
		wrapper: "Wrapper of the input and its sections.",
		input: "Button that displays the summary and opens the dropdown.",
		section: "Left and right sections of the input.",
		bottomSection: "Section under the input content.",
		label: "Label element.",
		required: "Required asterisk inside the label.",
		description: "Description element.",
		error: "Error element.",
		success: "Success message element.",
		placeholder: "Text displayed when the event does not repeat.",
		dropdown: "Popover dropdown.",
		controls: "Wrapper of all controls inside the dropdown or modal.",
		field: "Wrapper of a label and its controls.",
		fieldLabel: "Label of a field.",
		row: "Wrapper of controls that share a row.",
		select: "Root element of each select.",
		numberInput: "Root element of each number input.",
		dateInput: "Root element of the end date input.",
		unit: "Text after a number input, such as `weeks`.",
		weekdays: "Wrapper of the weekday buttons.",
		weekday: "Weekday button.",
		days: "Wrapper of the day of the month buttons.",
		day: "Day of the month button.",
		months: "Wrapper of the month buttons.",
		month: "Month button.",
		hint: "Text shown for a day that some months or years do not have.",
		custom: "Wrapper of the content shown for a rule that cannot be edited.",
		customMessage: "Message shown for a rule that cannot be edited.",
		customRule: "Code block with the text of a rule that cannot be edited.",
		replaceButton: "Button that starts a new rule.",
	},

	vars: {
		controls: {
			"--recurrence-input-fz": "Controls `font-size` of the dropdown content.",
		},
	},

	modifiers: [
		{
			modifier: "data-selected",
			selector: "weekday",
			condition: "Weekday is part of the rule",
		},
		{
			modifier: "data-selected",
			selector: "day",
			condition: "Day is part of the rule",
		},
		{
			modifier: "data-last-day",
			selector: "day",
			condition: "Button selects the last day of the month",
		},
		{
			modifier: "data-selected",
			selector: "month",
			condition: "Month is part of the rule",
		},
		{
			modifier: "data-read-only",
			selector: "input",
			condition: "`readOnly` prop is `true`",
		},
	],
};
