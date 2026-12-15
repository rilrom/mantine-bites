import { RecurrenceInput } from "@mantine-bites/recurrence-input";
import type { MantineDemo } from "@mantinex/demo";

const code = `
import { RecurrenceInput } from '@mantine-bites/recurrence-input';

function Demo() {
  return (
    <RecurrenceInput label="Repeat" startDate="2026-12-15" dropdownType="modal" clearable />
  );
}
`;

function Demo() {
	return (
		<RecurrenceInput
			label="Repeat"
			startDate="2026-12-15"
			dropdownType="modal"
			clearable
		/>
	);
}

export const modal: MantineDemo = {
	type: "code",
	component: Demo,
	code,
	centered: true,
	maxWidth: 360,
};
