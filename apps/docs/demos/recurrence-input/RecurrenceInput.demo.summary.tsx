import { List } from "@mantine/core";
import { getRecurrenceSummary } from "@mantine-bites/recurrence-input";
import type { MantineDemo } from "@mantinex/demo";

const code = `
import { getRecurrenceSummary } from '@mantine-bites/recurrence-input';
import { List } from '@mantine/core';

const rules = [
  'FREQ=DAILY;COUNT=5',
  'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE',
  'FREQ=MONTHLY;BYDAY=-1FR;UNTIL=20271231T235959',
  'FREQ=YEARLY;BYMONTH=3,9;BYMONTHDAY=1',
];

function Demo() {
  return (
    <List>
      {rules.map((rule) => (
        <List.Item key={rule}>{getRecurrenceSummary(rule)}</List.Item>
      ))}
    </List>
  );
}
`;

const rules = [
	"FREQ=DAILY;COUNT=5",
	"FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE",
	"FREQ=MONTHLY;BYDAY=-1FR;UNTIL=20271231T235959",
	"FREQ=YEARLY;BYMONTH=3,9;BYMONTHDAY=1",
];

function Demo() {
	return (
		<List>
			{rules.map((rule) => (
				<List.Item key={rule}>{getRecurrenceSummary(rule)}</List.Item>
			))}
		</List>
	);
}

export const summary: MantineDemo = {
	type: "code",
	component: Demo,
	code,
	centered: true,
	maxWidth: 360,
};
