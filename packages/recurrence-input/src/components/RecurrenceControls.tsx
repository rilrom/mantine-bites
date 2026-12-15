import { Box, Button, Code } from "@mantine/core";
import { useId } from "@mantine/hooks";
import { useEffect, useRef, useState } from "react";
import {
	RecurrenceInputContext,
	type RecurrenceInputContextValue,
} from "../RecurrenceInput.context.js";
import type { RecurrenceFrequency, RecurrenceRule } from "../types.js";
import {
	formatDateParts,
	getTodayParts,
	parseDateParts,
} from "../utils/date.js";
import { setFrequency, setInterval } from "../utils/editRecurrenceRule.js";
import { parseRecurrenceRule } from "../utils/parseRecurrenceRule.js";
import { stringifyRecurrenceRule } from "../utils/stringifyRecurrenceRule.js";
import { ControlSelect } from "./ControlSelect.js";
import { EndField } from "./EndField.js";
import { NumericInput } from "./NumericInput.js";
import { OnField } from "./OnField.js";
import { WeekdaysField } from "./WeekdaysField.js";

const FREQUENCIES: RecurrenceFrequency[] = [
	"daily",
	"weekly",
	"monthly",
	"yearly",
];

const NONE = "none";

export interface RecurrenceControlsProps
	extends Omit<RecurrenceInputContextValue, "start" | "minDate"> {
	value: string | null;
	onChange: (value: string | null) => void;
	startDate: string | null | undefined;
}

export function RecurrenceControls({
	value,
	onChange,
	startDate,
	getStyles,
	labels,
	locale,
	firstDayOfWeek,
	withinPortal,
	controlProps,
}: RecurrenceControlsProps) {
	const eventStart = parseDateParts(startDate);
	const start = eventStart ?? getTodayParts();

	const [replacedValue, setReplacedValue] = useState<string | null>(null);
	const frequencyRef = useRef<HTMLInputElement>(null);
	const frequencyId = useId();
	const intervalId = useId();
	const unitId = useId();

	const parsed = value ? parseRecurrenceRule(value, { startDate }) : null;
	const rule = parsed?.status === "supported" ? parsed.rule : null;
	const isCustom = parsed !== null && rule === null;
	const isReplacing = isCustom && replacedValue === value;

	useEffect(() => {
		if (isReplacing) {
			frequencyRef.current?.focus();
		}
	}, [isReplacing]);

	const setRule = (next: RecurrenceRule) =>
		onChange(stringifyRecurrenceRule(next));

	const handleFrequencyChange = (next: string | null) => {
		if (next === NONE) {
			onChange(null);
		} else if (next && next !== rule?.frequency) {
			setRule(
				setFrequency(rule, next as RecurrenceFrequency, start, firstDayOfWeek),
			);
		}
	};

	return (
		<RecurrenceInputContext
			value={{
				getStyles,
				labels,
				locale,
				firstDayOfWeek,
				start,
				minDate: eventStart ? formatDateParts(eventStart) : undefined,
				withinPortal,
				controlProps,
			}}
		>
			<Box {...getStyles("controls")} size={controlProps.size}>
				{isCustom && (
					<div {...getStyles("custom")}>
						<div {...getStyles("customMessage")}>
							{parsed.status === "invalid"
								? labels.invalidRuleMessage
								: labels.customRuleMessage}
						</div>
						<Code block {...getStyles("customRule")}>
							{value}
						</Code>
						{!isReplacing && (
							<Button
								{...getStyles("replaceButton")}
								variant="default"
								{...controlProps}
								onClick={() => setReplacedValue(value)}
							>
								{labels.replaceRule}
							</Button>
						)}
					</div>
				)}

				{(!isCustom || isReplacing) && (
					<div {...getStyles("field")}>
						<label {...getStyles("fieldLabel")} htmlFor={frequencyId}>
							{labels.frequency}
						</label>
						<ControlSelect
							ref={frequencyRef}
							id={frequencyId}
							data={[
								{ value: NONE, label: labels.none },
								...FREQUENCIES.map((frequency) => ({
									value: frequency,
									label: labels[frequency],
								})),
							]}
							value={isCustom ? null : (rule?.frequency ?? NONE)}
							placeholder={labels.replacePlaceholder}
							onChange={handleFrequencyChange}
						/>
					</div>
				)}

				{rule && (
					<>
						<div {...getStyles("field")}>
							<label {...getStyles("fieldLabel")} htmlFor={intervalId}>
								{labels.interval}
							</label>
							<div {...getStyles("row")}>
								<NumericInput
									id={intervalId}
									aria-describedby={unitId}
									value={rule.interval}
									onChange={(interval) =>
										setRule(setInterval(rule, interval, firstDayOfWeek))
									}
								/>
								<span {...getStyles("unit")} id={unitId}>
									{labels.intervalUnit(rule.frequency, rule.interval)}
								</span>
							</div>
						</div>

						{rule.frequency === "weekly" && (
							<WeekdaysField rule={rule} onChange={setRule} />
						)}

						{(rule.frequency === "monthly" || rule.frequency === "yearly") && (
							<OnField rule={rule} onChange={setRule} />
						)}

						<EndField rule={rule} onChange={setRule} />
					</>
				)}
			</Box>
		</RecurrenceInputContext>
	);
}
