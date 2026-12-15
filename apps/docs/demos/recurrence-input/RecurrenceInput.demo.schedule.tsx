import { Stack } from "@mantine/core";
import { MonthView, type ScheduleEventData } from "@mantine/schedule";
import { RecurrenceInput } from "@mantine-bites/recurrence-input";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";

const code = `
import { RecurrenceInput } from '@mantine-bites/recurrence-input';
import { Stack } from '@mantine/core';
import { MonthView, type ScheduleEventData } from '@mantine/schedule';
import { useState } from 'react';

const start = '2026-12-01 09:00:00';
const end = '2026-12-01 10:00:00';

function Demo() {
  const [date, setDate] = useState('2026-12-01');
  const [rrule, setRrule] = useState<string | null>(
    'FREQ=WEEKLY;BYDAY=TU,FR;UNTIL=20261225T235959'
  );

  const event = { id: 1, title: 'Standup', start, end, color: 'blue' };
  const events: ScheduleEventData[] = [rrule ? { ...event, recurrence: { rrule } } : event];

  return (
    <Stack>
      <RecurrenceInput
        label="Repeat"
        maw={420}
        startDate={start}
        value={rrule}
        onChange={setRrule}
      />
      <MonthView date={date} onDateChange={setDate} events={events} />
    </Stack>
  );
}
`;

const start = "2026-12-01 09:00:00";
const end = "2026-12-01 10:00:00";

function Demo() {
	const [date, setDate] = useState("2026-12-01");
	const [rrule, setRrule] = useState<string | null>(
		"FREQ=WEEKLY;BYDAY=TU,FR;UNTIL=20261225T235959",
	);

	const event = { id: 1, title: "Standup", start, end, color: "blue" };
	const events: ScheduleEventData[] = [
		rrule ? { ...event, recurrence: { rrule } } : event,
	];

	return (
		<Stack>
			<RecurrenceInput
				label="Repeat"
				maw={420}
				startDate={start}
				value={rrule}
				onChange={setRrule}
			/>
			<MonthView date={date} onDateChange={setDate} events={events} />
		</Stack>
	);
}

export const schedule: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
