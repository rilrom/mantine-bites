import { RecurrenceInput } from "@mantine-bites/recurrence-input";
import type { MantineDemo } from "@mantinex/demo";

const code = `
import { RecurrenceInput } from '@mantine-bites/recurrence-input';

function Demo() {
  return (
    <RecurrenceInput
      label="Repeat"
      startDate="2026-12-15"
      defaultValue="FREQ=MONTHLY;BYMONTHDAY=13;BYDAY=FR"
    />
  );
}
`;

function Demo() {
	return (
		<RecurrenceInput
			label="Repeat"
			startDate="2026-12-15"
			defaultValue="FREQ=MONTHLY;BYMONTHDAY=13;BYDAY=FR"
		/>
	);
}

export const customRule: MantineDemo = {
	type: "code",
	component: Demo,
	code,
	centered: true,
	maxWidth: 360,
};
