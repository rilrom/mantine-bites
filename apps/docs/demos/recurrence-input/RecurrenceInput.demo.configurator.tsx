import { RecurrenceInput } from "@mantine-bites/recurrence-input";
import type { MantineDemo } from "@mantinex/demo";

const code = `
import { RecurrenceInput } from '@mantine-bites/recurrence-input';

function Demo() {
  return (
    <RecurrenceInput{{props}}
      startDate="2026-12-15"
      defaultValue="FREQ=WEEKLY;BYDAY=MO"
    />
  );
}
`;

function Wrapper(props: Record<string, unknown>) {
	return (
		<RecurrenceInput
			{...props}
			startDate="2026-12-15"
			defaultValue="FREQ=WEEKLY;BYDAY=MO"
		/>
	);
}

export const configurator: MantineDemo = {
	type: "configurator",
	component: Wrapper,
	code,
	centered: true,
	maxWidth: 360,
	controls: [
		{
			prop: "label",
			type: "string",
			initialValue: "Repeat",
			libraryValue: "__",
		},
		{
			prop: "description",
			type: "string",
			initialValue: "How often the event happens",
			libraryValue: "__",
		},
		{ prop: "error", type: "string", initialValue: "", libraryValue: "" },
		{
			prop: "variant",
			type: "select",
			data: ["default", "filled", "unstyled"],
			initialValue: "default",
			libraryValue: "default",
		},
		{ prop: "size", type: "size", initialValue: "sm", libraryValue: "sm" },
		{ prop: "radius", type: "size", initialValue: "sm", libraryValue: "sm" },
		{
			prop: "disabled",
			type: "boolean",
			initialValue: false,
			libraryValue: false,
		},
		{
			prop: "readOnly",
			type: "boolean",
			initialValue: false,
			libraryValue: false,
		},
	],
};
