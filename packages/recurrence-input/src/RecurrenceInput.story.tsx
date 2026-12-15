import "@mantine/dates/styles.css";

import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { RecurrenceInput } from "./index.js";

export default { title: "RecurrenceInput" };

export function Default() {
	const [value, setValue] = useState<string | null>("FREQ=WEEKLY;BYDAY=MO,WE");

	return (
		<Stack maw={400} p="md">
			<RecurrenceInput
				label="Repeat"
				description="How often the event happens"
				startDate="2026-12-15"
				clearable
				value={value}
				onChange={setValue}
			/>
			<Code>{String(value)}</Code>
		</Stack>
	);
}

export function InModal() {
	return (
		<Stack maw={400} p="md">
			<RecurrenceInput label="Repeat" dropdownType="modal" clearable />
		</Stack>
	);
}

export function States() {
	return (
		<Stack maw={400} p="md">
			<RecurrenceInput label="Empty" />
			<RecurrenceInput label="Error" error="Pick a rule" withAsterisk />
			<RecurrenceInput label="Disabled" defaultValue="FREQ=DAILY" disabled />
			<RecurrenceInput label="Read only" defaultValue="FREQ=DAILY" readOnly />
			<RecurrenceInput
				label="Custom rule"
				defaultValue="FREQ=MONTHLY;BYMONTHDAY=13;BYDAY=FR"
			/>
			<RecurrenceInput label="Invalid rule" defaultValue="hello" />
		</Stack>
	);
}

export function Sizes() {
	return (
		<Stack maw={400} p="md">
			{["xs", "sm", "md", "lg", "xl"].map((size) => (
				<RecurrenceInput
					key={size}
					label={size}
					size={size}
					defaultValue="FREQ=WEEKLY;BYDAY=MO"
				/>
			))}
		</Stack>
	);
}
