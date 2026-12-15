import {
	type __BaseInputProps,
	type __InputStylesNames,
	type BoxProps,
	type ClearSectionMode,
	createVarsResolver,
	type ElementProps,
	type Factory,
	factory,
	getFontSize,
	Input,
	type InputClearButtonProps,
	type InputVariant,
	Modal,
	type ModalProps,
	Popover,
	type PopoverProps,
	type StylesApiProps,
	useInputProps,
	useResolvedStylesApi,
	useStyles,
} from "@mantine/core";
import { type DayOfWeek, useDatesContext } from "@mantine/dates";
import { useId, useUncontrolled } from "@mantine/hooks";
import { type KeyboardEvent, useEffect, useEffectEvent } from "react";
import { RecurrenceControls } from "./components/RecurrenceControls.js";
import {
	DEFAULT_RECURRENCE_INPUT_LABELS,
	type RecurrenceInputLabels,
} from "./labels.js";
import classes from "./RecurrenceInput.module.css";
import { getRecurrenceSummary } from "./utils/getRecurrenceSummary.js";

export type RecurrenceInputStylesNames =
	| __InputStylesNames
	| "placeholder"
	| "dropdown"
	| "controls"
	| "field"
	| "fieldLabel"
	| "row"
	| "select"
	| "numberInput"
	| "dateInput"
	| "unit"
	| "weekdays"
	| "weekday"
	| "days"
	| "day"
	| "months"
	| "month"
	| "hint"
	| "custom"
	| "customMessage"
	| "customRule"
	| "replaceButton";

export type RecurrenceInputCssVariables = {
	controls: "--recurrence-input-fz";
};

export interface RecurrenceInputProps
	extends BoxProps,
		__BaseInputProps,
		StylesApiProps<RecurrenceInputFactory>,
		ElementProps<
			"button",
			"value" | "defaultValue" | "onChange" | "size" | "type"
		> {
	/** Controlled RFC 5545 `RRULE` string, `null` when the event does not repeat */
	value?: string | null;

	/** Uncontrolled default value */
	defaultValue?: string | null;

	/** Called with a bare `RRULE` string, or `null` when the event does not repeat */
	onChange?: (value: string | null) => void;

	/** First day of the event in `YYYY-MM-DD` format, a time after the date is ignored. Sets the weekday, day, and month of a new rule, today by default */
	startDate?: string | null;

	/** Text overrides, merged with the English defaults */
	labels?: Partial<RecurrenceInputLabels>;

	/** `dayjs` locale for weekday names, month names, and dates, value of `DatesProvider` by default */
	locale?: string;

	/** First day of the week from `0` (Sunday) to `6` (Saturday), value of `DatesProvider` by default */
	firstDayOfWeek?: DayOfWeek;

	/** Text displayed when the event does not repeat, `labels.none` by default */
	placeholder?: string;

	/** Shows the rule without letting the user change it, `false` by default */
	readOnly?: boolean;

	/** Displays a clear button in the right section when there is a value, `false` by default */
	clearable?: boolean;

	/** Determines how the clear button and `rightSection` are rendered, `'both'` by default */
	clearSectionMode?: ClearSectionMode;

	/** Props passed down to the clear button */
	clearButtonProps?: InputClearButtonProps;

	/** Type of the dropdown, `'popover'` by default */
	dropdownType?: "popover" | "modal";

	/** Controlled dropdown opened state */
	dropdownOpened?: boolean;

	/** Uncontrolled dropdown initial opened state */
	defaultDropdownOpened?: boolean;

	/** Called when the dropdown opens */
	onDropdownOpen?: () => void;

	/** Called when the dropdown closes */
	onDropdownClose?: () => void;

	/** Props passed down to the `Popover` component */
	popoverProps?: Partial<Omit<PopoverProps, "children">>;

	/** Props passed down to the `Modal` component */
	modalProps?: Partial<Omit<ModalProps, "children">>;
}

export type RecurrenceInputFactory = Factory<{
	props: RecurrenceInputProps;
	ref: HTMLButtonElement;
	stylesNames: RecurrenceInputStylesNames;
	vars: RecurrenceInputCssVariables;
	variant: InputVariant;
}>;

const defaultProps = {
	size: "sm",
	dropdownType: "popover",
} satisfies Partial<RecurrenceInputProps>;

const varsResolver = createVarsResolver<RecurrenceInputFactory>(
	(_, { size }) => ({
		controls: { "--recurrence-input-fz": getFontSize(size) },
	}),
);

/** Popover closes on Escape in the capture phase, so it cannot tell that a select or calendar inside it is open. */
function isInsideNestedDropdown(event: KeyboardEvent<HTMLElement>): boolean {
	const target = event.target as HTMLElement;

	return (
		target.getAttribute("aria-expanded") === "true" ||
		target.closest("[data-dates-dropdown]") !== null
	);
}

export const RecurrenceInput = factory<RecurrenceInputFactory>((_props) => {
	const {
		inputProps,
		wrapperProps,
		classNames,
		styles,
		unstyled,
		value,
		defaultValue,
		onChange,
		startDate,
		labels: labelOverrides,
		locale,
		firstDayOfWeek,
		placeholder,
		radius,
		disabled,
		readOnly,
		clearable,
		clearSectionMode,
		clearButtonProps,
		dropdownType,
		dropdownOpened,
		defaultDropdownOpened,
		onDropdownOpen,
		onDropdownClose,
		popoverProps,
		modalProps,
		rightSection,
		onClick,
		name,
		form,
		...others
	} = useInputProps("RecurrenceInput", defaultProps, _props);

	const props = inputProps.__stylesApiProps as RecurrenceInputProps;

	const { resolvedClassNames, resolvedStyles } =
		useResolvedStylesApi<RecurrenceInputFactory>({
			classNames,
			styles,
			props,
		});

	const getStyles = useStyles<RecurrenceInputFactory>({
		name: "RecurrenceInput",
		classes,
		props,
		classNames,
		styles,
		unstyled,
		attributes: wrapperProps.attributes,
		vars: props.vars,
		varsResolver,
	});

	const [_value, setValue] = useUncontrolled<string | null>({
		value,
		defaultValue,
		finalValue: null,
		onChange,
	});

	const [opened, setOpened] = useUncontrolled({
		value: dropdownOpened,
		defaultValue: defaultDropdownOpened,
		finalValue: false,
	});
	const id = useId(wrapperProps.id);
	const valueId = `${id}-value`;
	const datesContext = useDatesContext();
	const _locale = datesContext.getLocale(locale);
	const _firstDayOfWeek = datesContext.getFirstDayOfWeek(firstDayOfWeek);
	const labels = { ...DEFAULT_RECURRENCE_INPUT_LABELS, ...labelOverrides };
	const isModal = dropdownType === "modal";
	const isLocked = Boolean(disabled || readOnly);
	const isOpened = opened && !isLocked;

	const open = () => {
		if (!opened) {
			setOpened(true);
			onDropdownOpen?.();
		}
	};

	const close = () => {
		if (opened) {
			setOpened(false);
			onDropdownClose?.();
		}
	};

	const closeLocked = useEffectEvent(close);

	useEffect(() => {
		if (isLocked) {
			closeLocked();
		}
	}, [isLocked]);

	const summary = getRecurrenceSummary(_value, {
		labels,
		startDate,
		locale: _locale,
		firstDayOfWeek: _firstDayOfWeek,
	});

	const hasLabel = Boolean(wrapperProps.label);
	const labelId = wrapperProps.labelProps?.id || `${id}-label`;
	const labelledBy = others["aria-labelledby"];

	// A surrounding Modal closes on Escape unless the focused element has this attribute.
	const stopPropagation = { "data-mantine-stop-propagation": true };

	const controls = (
		<RecurrenceControls
			value={_value}
			onChange={setValue}
			startDate={startDate}
			getStyles={getStyles}
			labels={labels}
			locale={_locale}
			firstDayOfWeek={_firstDayOfWeek}
			withinPortal={isModal}
			controlProps={{
				size: inputProps.size,
				radius,
				attributes: isModal
					? undefined
					: { root: stopPropagation, input: stopPropagation },
			}}
		/>
	);

	return (
		<>
			{isModal && (
				<Modal
					title={wrapperProps.label || others["aria-label"] || labels.frequency}
					closeButtonProps={{ "aria-label": labels.close }}
					size="sm"
					unstyled={unstyled}
					{...modalProps}
					opened={isOpened}
					onClose={() => {
						modalProps?.onClose?.();
						close();
					}}
				>
					{controls}
				</Modal>
			)}

			<Input.Wrapper
				{...wrapperProps}
				__staticSelector="RecurrenceInput"
				id={id}
			>
				<Popover
					position="bottom-start"
					width="target"
					trapFocus
					returnFocus
					unstyled={unstyled}
					{...popoverProps}
					opened={isOpened && !isModal}
					closeOnEscape={false}
					disabled={popoverProps?.disabled || isModal || isLocked}
					onChange={(nextOpened) => {
						popoverProps?.onChange?.(nextOpened);

						if (!nextOpened) {
							close();
						}
					}}
				>
					<Popover.Target>
						<Input
							component="button"
							type="button"
							multiline
							radius={radius}
							disabled={disabled}
							data-read-only={readOnly || undefined}
							rightSection={rightSection}
							__clearable={Boolean(clearable && _value && !isLocked)}
							__clearSectionMode={clearSectionMode}
							__clearSection={
								<Input.ClearButton
									aria-label={labels.clear}
									unstyled={unstyled}
									{...clearButtonProps}
									onClick={(event) => {
										clearButtonProps?.onClick?.(event);
										setValue(null);
									}}
								/>
							}
							{...inputProps}
							// Input reads multiline from these props when it sets the vertical padding.
							__stylesApiProps={{ ...props, multiline: true }}
							__staticSelector="RecurrenceInput"
							classNames={{
								...resolvedClassNames,
								input: [!unstyled && classes.input, resolvedClassNames?.input]
									.filter(Boolean)
									.join(" "),
							}}
							styles={resolvedStyles}
							{...others}
							aria-labelledby={
								labelledBy ?? (hasLabel ? `${labelId} ${valueId}` : undefined)
							}
							onClick={(event) => {
								onClick?.(event);

								if (isLocked) {
									return;
								}

								if (opened) {
									close();
								} else {
									open();
								}
							}}
						>
							<span id={valueId}>
								{_value ? (
									summary
								) : (
									<Input.Placeholder
										__staticSelector="RecurrenceInput"
										error={inputProps.error}
										classNames={resolvedClassNames}
										styles={resolvedStyles}
										unstyled={unstyled}
									>
										{placeholder ?? labels.none}
									</Input.Placeholder>
								)}
							</span>
						</Input>
					</Popover.Target>

					<Popover.Dropdown
						{...getStyles("dropdown")}
						{...stopPropagation}
						aria-labelledby={labelledBy ?? (hasLabel ? labelId : id)}
						onKeyDownCapture={(event) => {
							if (
								event.key === "Escape" &&
								popoverProps?.closeOnEscape !== false &&
								!isInsideNestedDropdown(event)
							) {
								popoverProps?.onChange?.(false);
								close();
								popoverProps?.onDismiss?.();
							}
						}}
					>
						{controls}
					</Popover.Dropdown>
				</Popover>
			</Input.Wrapper>

			{name && (
				<input
					type="hidden"
					name={name}
					form={form}
					value={_value ?? ""}
					disabled={disabled}
				/>
			)}
		</>
	);
});

RecurrenceInput.displayName = "RecurrenceInput";
RecurrenceInput.classes = classes;
RecurrenceInput.varsResolver = varsResolver;

export namespace RecurrenceInput {
	export type Props = RecurrenceInputProps;
	export type StylesNames = RecurrenceInputStylesNames;
	export type CssVariables = RecurrenceInputCssVariables;
	export type Factory = RecurrenceInputFactory;
}
