import { Button, Code, Stack } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { RecurrenceInput } from "@mantine-bites/recurrence-input";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";

const code = `
import { RecurrenceInput } from '@mantine-bites/recurrence-input';
import { Button, Code, Stack } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { useState } from 'react';

function Demo() {
  const [submitted, setSubmitted] = useState('');

  const form = useForm({
    initialValues: {
      date: '2026-12-15' as string | null,
      rrule: null as string | null,
    },
    validate: {
      rrule: (value) => (value ? null : 'Pick how often the task repeats'),
    },
  });

  return (
    <form onSubmit={form.onSubmit((values) => setSubmitted(JSON.stringify(values, null, 2)))}>
      <Stack>
        <DatePickerInput label="First day" {...form.getInputProps('date')} />
        <RecurrenceInput
          label="Repeat"
          withAsterisk
          startDate={form.values.date}
          {...form.getInputProps('rrule')}
        />
        <Button type="submit">Save</Button>
        {submitted && <Code block>{submitted}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState("");

	const form = useForm({
		initialValues: {
			date: "2026-12-15" as string | null,
			rrule: null as string | null,
		},
		validate: {
			rrule: (value) => (value ? null : "Pick how often the task repeats"),
		},
	});

	return (
		<form
			onSubmit={form.onSubmit((values) =>
				setSubmitted(JSON.stringify(values, null, 2)),
			)}
		>
			<Stack>
				<DatePickerInput label="First day" {...form.getInputProps("date")} />
				<RecurrenceInput
					label="Repeat"
					withAsterisk
					startDate={form.values.date}
					{...form.getInputProps("rrule")}
				/>
				<Button type="submit">Save</Button>
				{submitted && <Code block>{submitted}</Code>}
			</Stack>
		</form>
	);
}

export const form: MantineDemo = {
	type: "code",
	component: Demo,
	code,
	centered: true,
	maxWidth: 360,
};
