import { Code } from "@mantine/core";
import { RecurrenceInput } from "@mantine-bites/recurrence-input";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";

const code = `
import { RecurrenceInput } from '@mantine-bites/recurrence-input';
import { Code } from '@mantine/core';
import { useState } from 'react';

function Demo() {
  const [value, setValue] = useState<string | null>('FREQ=WEEKLY;BYDAY=TU,TH');

  return (
    <>
      <RecurrenceInput
        label="Repeat"
        description="How often the event happens"
        startDate="2026-12-15"
        clearable
        value={value}
        onChange={setValue}
      />
      <Code block mt="md">
        {value ?? 'null'}
      </Code>
    </>
  );
}
`;

function Demo() {
	const [value, setValue] = useState<string | null>("FREQ=WEEKLY;BYDAY=TU,TH");

	return (
		<>
			<RecurrenceInput
				label="Repeat"
				description="How often the event happens"
				startDate="2026-12-15"
				clearable
				value={value}
				onChange={setValue}
			/>
			<Code block mt="md">
				{value ?? "null"}
			</Code>
		</>
	);
}

export const usage: MantineDemo = {
	type: "code",
	component: Demo,
	code,
	centered: true,
	maxWidth: 360,
};
