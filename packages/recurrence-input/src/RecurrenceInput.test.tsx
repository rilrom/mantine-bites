import { Modal } from "@mantine/core";
import { DatesProvider } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { render, screen, tests } from "@mantine-tests/core";
import { act, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { axe } from "jest-axe";
import {
	RecurrenceInput,
	type RecurrenceInputProps,
	type RecurrenceInputStylesNames,
} from "./RecurrenceInput.js";

const defaultProps: RecurrenceInputProps = {
	label: "Repeat",
	startDate: "2026-12-15",
};

const getInput = () => screen.getByRole("button", { name: /^Repeat/ });

async function pick(label: string, option: string) {
	await userEvent.click(screen.getByRole("combobox", { name: label }));
	await userEvent.click(await screen.findByRole("option", { name: option }));
}

async function setup(props: RecurrenceInputProps = {}) {
	const onChange = jest.fn();

	render(<RecurrenceInput {...defaultProps} {...props} onChange={onChange} />);

	await userEvent.click(getInput());
	await screen.findByRole("dialog");

	return onChange;
}

interface FormProps {
	mode: "controlled" | "uncontrolled";
	onSubmit: (values: { rrule: string | null }) => void;
}

function Form({ mode, onSubmit }: FormProps) {
	const form = useForm<{ rrule: string | null }>({
		mode,
		initialValues: { rrule: null },
		validate: { rrule: (value) => (value ? null : "Pick a rule") },
	});

	return (
		<form onSubmit={form.onSubmit((values) => onSubmit(values))}>
			<RecurrenceInput
				{...defaultProps}
				key={form.key("rrule")}
				{...form.getInputProps("rrule")}
			/>
			<button type="submit">Save</button>
		</form>
	);
}

describe("@mantine-bites/recurrence-input/RecurrenceInput", () => {
	tests.itSupportsSystemProps<RecurrenceInputProps, RecurrenceInputStylesNames>(
		{
			component: RecurrenceInput,
			props: {
				...defaultProps,
				description: "test-description",
				error: "test-error",
				withAsterisk: true,
			},
			extend: true,
			classes: true,
			refType: HTMLButtonElement,
			displayName: "RecurrenceInput",
			stylesApiSelectors: [
				"root",
				"wrapper",
				"input",
				"label",
				"required",
				"description",
				"error",
			],
		},
	);

	it("includes the label and the summary in the accessible name", () => {
		render(<RecurrenceInput {...defaultProps} value="FREQ=DAILY" />);

		expect(getInput()).toHaveAccessibleName("Repeat Daily");
	});

	it("shows a placeholder when there is no value", () => {
		const { rerender } = render(<RecurrenceInput {...defaultProps} />);

		expect(getInput()).toHaveTextContent("Does not repeat");

		rerender(<RecurrenceInput {...defaultProps} placeholder="Pick one" />);

		expect(getInput()).toHaveTextContent("Pick one");
	});

	it.each(["popover", "modal"] as const)(
		"edits the value in a %s and returns focus on Escape",
		async (dropdownType) => {
			const onChange = jest.fn();

			render(
				<RecurrenceInput
					{...defaultProps}
					dropdownType={dropdownType}
					onChange={onChange}
				/>,
			);

			await userEvent.click(getInput());

			const dialog = await screen.findByRole("dialog");

			expect(dialog).toHaveAccessibleName(/Repeat/);

			const select = screen.getByRole("combobox", { name: "Repeats" });

			await userEvent.click(select);
			await userEvent.click(
				await screen.findByRole("option", { name: "Weekly" }),
			);

			expect(onChange).toHaveBeenCalledWith("FREQ=WEEKLY;BYDAY=TU");
			expect(dialog).toBeInTheDocument();

			await userEvent.click(select);
			await userEvent.keyboard("{Escape}");

			expect(select).toHaveAttribute("aria-expanded", "false");
			expect(screen.getByRole("dialog")).toBeInTheDocument();

			await userEvent.keyboard("{Escape}");

			await waitFor(() =>
				expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
			);
			await waitFor(() => expect(getInput()).toHaveFocus());
			expect(getInput()).toHaveTextContent("Weekly on Tuesday");
		},
	);

	it.each([
		["textbox", "Every"],
		["combobox", "Repeats"],
		["button", "Tuesday"],
		["button", /End date/],
	])(
		"closes only the popover on Escape from the %s %s in a modal",
		async (role, name) => {
			const onClose = jest.fn();

			render(
				<Modal opened onClose={onClose}>
					<RecurrenceInput
						{...defaultProps}
						defaultValue="FREQ=WEEKLY;BYDAY=TU;UNTIL=20271231T235959"
					/>
				</Modal>,
			);

			await userEvent.click(getInput());

			const control = await screen.findByRole(role, { name });

			act(() => control.focus());
			await userEvent.keyboard("{Escape}");

			await waitFor(() => expect(control).not.toBeInTheDocument());
			expect(onClose).not.toHaveBeenCalled();
		},
	);

	it("closes the modal when modalProps has onClose", async () => {
		const onClose = jest.fn();

		await setup({ dropdownType: "modal", modalProps: { onClose } });
		await userEvent.click(screen.getByRole("button", { name: "Close" }));

		expect(onClose).toHaveBeenCalledTimes(1);
		await waitFor(() =>
			expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
		);
	});

	it.each([{ disabled: true }, { readOnly: true }])(
		"stays closed after %j is removed",
		async (props) => {
			const { rerender } = render(<RecurrenceInput {...defaultProps} />);

			await userEvent.click(getInput());
			await screen.findByRole("dialog");

			rerender(<RecurrenceInput {...defaultProps} {...props} />);
			rerender(<RecurrenceInput {...defaultProps} />);

			await waitFor(() =>
				expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
			);
		},
	);

	it("matches the dropdown width to the input by default", async () => {
		const rect = jest
			.spyOn(HTMLElement.prototype, "getBoundingClientRect")
			.mockReturnValue({ x: 0, y: 0, width: 412, height: 36 } as DOMRect);

		await setup();

		await waitFor(() =>
			expect(screen.getByRole("dialog")).toHaveStyle({ width: "412px" }),
		);
		rect.mockRestore();
	});

	it("supports a custom dropdown width through popoverProps", async () => {
		await setup({ popoverProps: { width: "50%" } });

		expect(screen.getByRole("dialog")).toHaveStyle({ width: "50%" });
	});

	it("closes on Escape without roles and calls the popover callbacks", async () => {
		const onChange = jest.fn();
		const onDismiss = jest.fn();

		render(
			<RecurrenceInput
				{...defaultProps}
				popoverProps={{ withRoles: false, onChange, onDismiss }}
			/>,
		);

		await userEvent.click(getInput());

		const select = await screen.findByRole("combobox", { name: "Repeats" });

		select.focus();
		await userEvent.keyboard("{Escape}");

		await waitFor(() => expect(select).not.toBeInTheDocument());
		expect(onChange).toHaveBeenCalledWith(false);
		expect(onDismiss).toHaveBeenCalledTimes(1);
	});

	it.each(["popover", "modal"] as const)(
		"calls the dropdown callbacks once with a %s",
		async (dropdownType) => {
			const onDropdownOpen = jest.fn();
			const onDropdownClose = jest.fn();

			await setup({ dropdownType, onDropdownOpen, onDropdownClose });

			expect(onDropdownOpen).toHaveBeenCalledTimes(1);
			expect(onDropdownClose).not.toHaveBeenCalled();

			screen.getByRole("combobox", { name: "Repeats" }).focus();
			await userEvent.keyboard("{Escape}");

			await waitFor(() =>
				expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
			);
			expect(onDropdownOpen).toHaveBeenCalledTimes(1);
			expect(onDropdownClose).toHaveBeenCalledTimes(1);
		},
	);

	it("calls onDropdownClose once on a click outside", async () => {
		const onDropdownClose = jest.fn();

		await setup({ onDropdownClose });
		await userEvent.click(document.body);

		await waitFor(() =>
			expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
		);
		expect(onDropdownClose).toHaveBeenCalledTimes(1);
	});

	it("opens on mount with defaultDropdownOpened", async () => {
		render(<RecurrenceInput {...defaultProps} defaultDropdownOpened />);

		expect(await screen.findByRole("dialog")).toBeInTheDocument();
	});

	it("follows dropdownOpened", async () => {
		const onDropdownOpen = jest.fn();
		const props = { ...defaultProps, onDropdownOpen };
		const { rerender } = render(
			<RecurrenceInput {...props} dropdownOpened={false} />,
		);

		await userEvent.click(getInput());

		expect(onDropdownOpen).toHaveBeenCalledTimes(1);
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

		rerender(<RecurrenceInput {...props} dropdownOpened />);

		expect(await screen.findByRole("dialog")).toBeInTheDocument();
	});

	it("applies vars to the controls", async () => {
		await setup({
			classNames: { controls: "test-controls" },
			vars: () => ({ controls: { "--recurrence-input-fz": "20px" } }),
		});

		const controls = document.querySelector<HTMLElement>(".test-controls");

		expect(controls?.style.getPropertyValue("--recurrence-input-fz")).toBe(
			"20px",
		);
	});

	it("sets vertical padding for a summary that wraps", () => {
		render(
			<RecurrenceInput
				{...defaultProps}
				size="lg"
				classNames={{ wrapper: "test-wrapper" }}
			/>,
		);

		const wrapper = document.querySelector<HTMLElement>(".test-wrapper");

		expect(wrapper?.style.getPropertyValue("--input-padding-y")).toBe(
			"var(--input-padding-y-lg)",
		);
	});

	it("passes default props to the classNames function", () => {
		render(
			<RecurrenceInput
				{...defaultProps}
				classNames={(_, { size, dropdownType }) => ({
					input: `test-${size}-${dropdownType}`,
				})}
			/>,
		);

		expect(getInput()).toHaveClass("test-sm-popover");
	});

	it("names the modal when there is no label", async () => {
		render(<RecurrenceInput aria-label="Repeat" dropdownType="modal" />);

		await userEvent.click(getInput());

		expect(await screen.findByRole("dialog")).toHaveAccessibleName("Repeat");
	});

	it("clears the value without opening the dropdown", async () => {
		const onChange = jest.fn();

		render(
			<RecurrenceInput
				{...defaultProps}
				defaultValue="FREQ=HOURLY"
				clearable
				onChange={onChange}
			/>,
		);

		await userEvent.click(screen.getByLabelText("Clear"));

		expect(onChange).toHaveBeenCalledWith(null);
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it.each([{ disabled: true }, { readOnly: true }])(
		"does not open with %j",
		async (props) => {
			render(
				<RecurrenceInput
					{...defaultProps}
					{...props}
					value="FREQ=DAILY"
					clearable
				/>,
			);

			await userEvent.click(getInput());

			expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
			expect(screen.queryByLabelText("Clear")).not.toBeInTheDocument();
		},
	);

	it("submits the value with a native form", () => {
		const { container } = render(
			<form>
				<RecurrenceInput {...defaultProps} name="rrule" value="FREQ=DAILY" />
			</form>,
		);

		const form = container.querySelector("form") as HTMLFormElement;

		expect(new FormData(form).get("rrule")).toBe("FREQ=DAILY");
	});

	it.each(["controlled", "uncontrolled"] as const)(
		"works with @mantine/form in %s mode",
		async (mode) => {
			const onSubmit = jest.fn();

			render(<Form mode={mode} onSubmit={onSubmit} />);

			await userEvent.click(screen.getByText("Save"));

			expect(screen.getByText("Pick a rule")).toBeInTheDocument();
			expect(getInput()).toHaveAttribute("aria-invalid", "true");

			await userEvent.click(getInput());
			await userEvent.click(
				await screen.findByRole("combobox", { name: "Repeats" }),
			);
			await userEvent.click(
				await screen.findByRole("option", { name: "Daily" }),
			);
			await userEvent.click(screen.getByText("Save"));

			expect(onSubmit).toHaveBeenCalledWith({ rrule: "FREQ=DAILY" });
		},
	);

	it("has no accessibility violations", async () => {
		const { container } = render(
			<RecurrenceInput
				{...defaultProps}
				description="How often"
				value="FREQ=DAILY"
				clearable
			/>,
		);

		expect((await axe(container)).violations).toEqual([]);
	});

	it("applies Styles API props to the controls in the dropdown", async () => {
		await setup({
			value: "FREQ=WEEKLY;BYDAY=TU",
			classNames: { root: "test-root", controls: "test-controls" },
			styles: { weekday: { opacity: 0.5 } },
		});

		const dialog = screen.getByRole("dialog");

		expect(dialog.querySelector(".test-controls")).toHaveClass(
			"mantine-RecurrenceInput-controls",
		);
		expect(dialog.querySelector(".test-root")).not.toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Tuesday" })).toHaveStyle({
			opacity: 0.5,
		});
	});

	it.each([
		["Daily", "FREQ=DAILY"],
		["Weekly", "FREQ=WEEKLY;BYDAY=TU"],
		["Monthly", "FREQ=MONTHLY;BYMONTHDAY=15"],
		["Yearly", "FREQ=YEARLY;BYMONTH=12;BYMONTHDAY=15"],
	])("creates a %s rule from the start date", async (option, value) => {
		const onChange = await setup();

		await pick("Repeats", option);

		expect(onChange).toHaveBeenCalledTimes(1);
		expect(onChange).toHaveBeenCalledWith(value);
	});

	it("clears the rule", async () => {
		const onChange = await setup({ defaultValue: "FREQ=DAILY" });

		await pick("Repeats", "Does not repeat");

		expect(onChange).toHaveBeenCalledWith(null);
	});

	it("does not call onChange when the interval is empty", async () => {
		const onChange = await setup({ defaultValue: "FREQ=DAILY;INTERVAL=2" });
		const input = screen.getByRole("textbox", { name: "Every" });

		await userEvent.clear(input);

		expect(input).toHaveValue("");
		expect(onChange).not.toHaveBeenCalled();

		await userEvent.tab();

		expect(input).toHaveValue("2");

		await userEvent.clear(input);
		await userEvent.type(input, "12");

		expect(onChange).toHaveBeenLastCalledWith("FREQ=DAILY;INTERVAL=12");
	});

	it("toggles weekdays but keeps the last one", async () => {
		const onChange = await setup({ defaultValue: "FREQ=WEEKLY;BYDAY=TU" });

		await userEvent.click(screen.getByRole("button", { name: "Tuesday" }));

		expect(onChange).not.toHaveBeenCalled();

		await userEvent.click(screen.getByRole("button", { name: "Friday" }));

		expect(onChange).toHaveBeenLastCalledWith("FREQ=WEEKLY;BYDAY=TU,FR");

		await userEvent.click(screen.getByRole("button", { name: "Tuesday" }));

		expect(onChange).toHaveBeenLastCalledWith("FREQ=WEEKLY;BYDAY=FR");
	});

	it("builds a last weekday rule", async () => {
		const onChange = await setup({
			defaultValue: "FREQ=MONTHLY;BYMONTHDAY=15",
		});

		await pick("On", "Last");

		expect(onChange).toHaveBeenLastCalledWith("FREQ=MONTHLY;BYDAY=-1TU");

		await pick("Weekday", "Friday");

		expect(onChange).toHaveBeenLastCalledWith("FREQ=MONTHLY;BYDAY=-1FR");

		await pick("Weekday", "Weekday");

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1",
		);

		await pick("On", "First");

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=1",
		);

		await pick("Repeats", "Yearly");

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=YEARLY;BYMONTH=12;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=1",
		);
	});

	it("does not allow any weekday in a yearly rule with several months", async () => {
		const onChange = await setup({
			defaultValue: "FREQ=YEARLY;BYMONTH=3,9;BYDAY=-1FR",
		});

		await userEvent.click(screen.getByRole("combobox", { name: "Weekday" }));

		const option = await screen.findByRole("option", { name: "Weekday" });

		expect(option).toHaveAttribute("data-combobox-disabled", "true");

		await userEvent.click(option);

		expect(onChange).not.toHaveBeenCalled();
	});

	it("replaces the month of a yearly rule on any weekday", async () => {
		const onChange = await setup({
			defaultValue: "FREQ=YEARLY;BYMONTH=12;BYDAY=-1FR",
		});

		await pick("Weekday", "Weekday");

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=YEARLY;BYMONTH=12;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1",
		);

		await userEvent.click(screen.getByRole("button", { name: "March" }));

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=YEARLY;BYMONTH=3;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1",
		);

		await pick("Weekday", "Friday");
		await userEvent.click(screen.getByRole("button", { name: "September" }));

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=YEARLY;BYMONTH=3,9;BYDAY=-1FR",
		);
	});

	it("toggles days of the month but keeps the last one", async () => {
		const onChange = await setup({
			defaultValue: "FREQ=MONTHLY;BYMONTHDAY=15",
		});

		await userEvent.click(screen.getByRole("button", { name: "15" }));

		expect(onChange).not.toHaveBeenCalled();

		await userEvent.click(screen.getByRole("button", { name: "Last day" }));
		await userEvent.click(screen.getByRole("button", { name: "1" }));

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=MONTHLY;BYMONTHDAY=1,15,-1",
		);

		await userEvent.click(screen.getByRole("button", { name: "15" }));

		expect(onChange).toHaveBeenLastCalledWith("FREQ=MONTHLY;BYMONTHDAY=1,-1");
	});

	it("moves between days with the arrow keys", async () => {
		await setup({ value: "FREQ=MONTHLY;BYMONTHDAY=15" });

		const getDay = (name: string) => screen.getByRole("button", { name });

		expect(getDay("15")).toHaveAttribute("tabindex", "0");
		expect(getDay("1")).toHaveAttribute("tabindex", "-1");

		act(() => getDay("15").focus());
		await userEvent.keyboard("{ArrowDown}");

		expect(getDay("22")).toHaveFocus();

		await userEvent.keyboard("{ArrowRight}");

		expect(getDay("23")).toHaveFocus();
		expect(getDay("23")).toHaveAttribute("tabindex", "0");
		expect(getDay("15")).toHaveAttribute("tabindex", "-1");

		act(() => getDay("1").focus());
		await userEvent.keyboard("{ArrowLeft}{ArrowUp}");

		expect(getDay("1")).toHaveFocus();
	});

	it("moves by the rendered columns when the grid is narrow", async () => {
		await setup({
			value: "FREQ=MONTHLY;BYMONTHDAY=15",
			styles: { days: { gridTemplateColumns: "30px 30px 30px 30px 30px" } },
		});

		act(() => screen.getByRole("button", { name: "15" }).focus());
		await userEvent.keyboard("{ArrowDown}");

		expect(screen.getByRole("button", { name: "20" })).toHaveFocus();

		await userEvent.keyboard("{ArrowUp}{ArrowUp}");

		expect(screen.getByRole("button", { name: "10" })).toHaveFocus();
	});

	it.each([
		["FREQ=MONTHLY;BYMONTHDAY=15,31", "months"],
		["FREQ=MONTHLY;BYDAY=5FR", "months"],
		["FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=29", "years"],
		["FREQ=YEARLY;BYMONTH=5,6;BYMONTHDAY=31", "months"],
	])("warns that %s skips some %s", async (value, unit) => {
		await setup({ value });

		expect(
			screen.getByText(`Skipped in ${unit} without that day`),
		).toBeInTheDocument();
	});

	it.each([
		"FREQ=MONTHLY;BYMONTHDAY=28,-1",
		"FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=5",
		"FREQ=YEARLY;BYMONTH=5,7;BYMONTHDAY=31",
	])("does not warn about %s", async (value) => {
		await setup({ value });

		expect(screen.queryByText(/^Skipped in/)).not.toBeInTheDocument();
	});

	it("keeps the days inside the months of a yearly rule", async () => {
		const onChange = await setup({
			defaultValue: "FREQ=YEARLY;BYMONTH=12;BYMONTHDAY=31",
		});

		await userEvent.click(screen.getByRole("button", { name: "June" }));

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=YEARLY;BYMONTH=6,12;BYMONTHDAY=31",
		);

		await userEvent.click(screen.getByRole("button", { name: "December" }));

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=YEARLY;BYMONTH=6;BYMONTHDAY=30",
		);
		expect(
			screen.queryByRole("button", { name: "31" }),
		).not.toBeInTheDocument();
	});

	it("sets and removes an end", async () => {
		const onChange = await setup({
			startDate: "2099-12-15",
			defaultValue: "FREQ=DAILY",
		});

		await pick("Ends", "After");

		expect(onChange).toHaveBeenLastCalledWith("FREQ=DAILY;COUNT=10");

		await pick("Ends", "On date");

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=DAILY;UNTIL=21000115T235959",
		);

		await userEvent.click(screen.getByRole("button", { name: /End date/ }));
		await userEvent.click(
			await screen.findByRole("button", { name: "20 January 2100" }),
		);

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=DAILY;UNTIL=21000120T235959",
		);

		await pick("Ends", "Never");

		expect(onChange).toHaveBeenLastCalledWith("FREQ=DAILY");
	});

	it("does not default to an end date in the past", async () => {
		const onChange = await setup({
			startDate: "2020-01-01",
			defaultValue: "FREQ=DAILY",
		});

		await pick("Ends", "On date");

		const until = /UNTIL=(\d{8})/.exec(onChange.mock.lastCall[0])?.[1];
		const today = new Date().toISOString().slice(0, 10).replaceAll("-", "");

		expect(Number(until)).toBeGreaterThan(Number(today));
	});

	it("includes the displayed end date in its accessible name", async () => {
		await setup({ value: "FREQ=DAILY;UNTIL=20271231T235959" });

		expect(
			screen.getByRole("button", { name: "End date, December 31, 2027" }),
		).toHaveTextContent("December 31, 2027");
	});

	it("allows an end date in the past when there is no start date", async () => {
		const onChange = await setup({
			startDate: undefined,
			defaultValue: "FREQ=DAILY;UNTIL=20200115T235959",
		});

		await userEvent.click(screen.getByRole("button", { name: /End date/ }));
		await userEvent.click(
			await screen.findByRole("button", { name: "20 January 2020" }),
		);

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=DAILY;UNTIL=20200120T235959",
		);
	});

	it("keeps the UNTIL text when another part changes", async () => {
		const onChange = await setup({
			defaultValue: "FREQ=WEEKLY;BYDAY=MO;UNTIL=20270101T045959Z",
		});

		await userEvent.click(screen.getByRole("button", { name: "Friday" }));

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=WEEKLY;BYDAY=MO,FR;UNTIL=20270101T045959Z",
		);
	});

	it("adds WKST only while it changes the result", async () => {
		const onChange = jest.fn();

		render(
			<DatesProvider settings={{ firstDayOfWeek: 0 }}>
				<RecurrenceInput
					{...defaultProps}
					defaultValue="FREQ=WEEKLY;BYDAY=TU"
					onChange={onChange}
				/>
			</DatesProvider>,
		);

		await userEvent.click(getInput());

		const input = screen.getByRole("textbox", { name: "Every" });

		await userEvent.type(input, "{ArrowUp}");

		expect(onChange).toHaveBeenLastCalledWith(
			"FREQ=WEEKLY;INTERVAL=2;BYDAY=TU;WKST=SU",
		);

		await userEvent.type(input, "{ArrowDown}");

		expect(onChange).toHaveBeenLastCalledWith("FREQ=WEEKLY;BYDAY=TU");
	});

	it.each([
		"FREQ=WEEKLY",
		"RRULE:FREQ=DAILY",
		"FREQ=MONTHLY;BYDAY=FR;BYSETPOS=2",
		"FREQ=DAILY;BYDAY=MO,TU",
		"FREQ=HOURLY",
		"hello",
	])("does not call onChange when opened with %s", async (defaultValue) => {
		expect(await setup({ defaultValue })).not.toHaveBeenCalled();
	});

	it("keeps a rule it cannot show until a new one is picked", async () => {
		const value = "FREQ=MONTHLY;BYMONTHDAY=13;BYDAY=FR";
		const onChange = await setup({ defaultValue: value });

		expect(screen.getByText(value)).toBeInTheDocument();
		expect(screen.queryByRole("combobox")).not.toBeInTheDocument();

		await userEvent.click(screen.getByRole("button", { name: "Replace rule" }));

		expect(onChange).not.toHaveBeenCalled();
		expect(screen.getByText(value)).toBeInTheDocument();
		expect(screen.getByRole("combobox", { name: "Repeats" })).toHaveFocus();

		await pick("Repeats", "Daily");

		expect(onChange).toHaveBeenCalledWith("FREQ=DAILY");
		expect(screen.queryByText(value)).not.toBeInTheDocument();
	});

	it.each([
		"FREQ=WEEKLY;BYDAY=TU;COUNT=3",
		"FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=29;UNTIL=20301231",
		"FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1",
		"FREQ=HOURLY",
	])("has no accessibility violations when opened with %s", async (value) => {
		await setup({ value });

		expect((await axe(screen.getByRole("dialog"))).violations).toEqual([]);
	});
});
