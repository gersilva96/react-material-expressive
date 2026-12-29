import {ReactNode, useId, useRef, useState} from "react";
import {cn} from "../../utils/helpers";
import {useControlled} from "../../utils/_useControlled";
import {useIsomorphicLayoutEffect} from "../../utils/_useIsomorphicLayoutEffect";
import {Button} from "../button/Button";
import {IconButton} from "../button/IconButton";
import {Dialog} from "../dialogs/Dialog";
import {
  FieldInput,
  keyboardIcon,
  ModeToggle,
  Wheel,
} from "../scroll-field/_Field";
import {ClockDial} from "./_ClockDial";

export interface TimeValue {
  /** 0–23. */
  hours: number;
  /** 0–59. */
  minutes: number;
}

export interface TimePickerLabels {
  am?: string;
  cancel?: ReactNode;
  confirm?: ReactNode;
  hour?: string;
  hourError?: string;
  minute?: string;
  minuteError?: string;
  pm?: string;
  /** Accessible name of the picker. Expressive omits the visible headline. */
  supporting?: ReactNode;
  switchToDial?: string;
  switchToInput?: string;
  switchToScroll?: string;
}

const TIME_LABELS: Required<TimePickerLabels> = {
  am: "AM",
  cancel: "Cancel",
  confirm: "OK",
  hour: "Hour",
  hourError: "Invalid hour",
  minute: "Minute",
  minuteError: "Invalid minute",
  pm: "PM",
  supporting: "Select time",
  switchToDial: "Switch to dial",
  switchToInput: "Switch to keyboard input",
  switchToScroll: "Switch to scroll",
};

interface SharedProps {
  /** Display cycle only. TimeValue always uses hours 0–23. */
  hourCycle?: 12 | 24;
  labels?: TimePickerLabels;
  value?: TimeValue;
}

export interface TimePickerProps extends SharedProps {
  /** Shorthand for variant="input". */
  input?: boolean;
  isVisible: boolean;
  onClose: () => void;
  onConfirm?: (value: TimeValue) => void;
  /** The clock can sit below or beside the fields. */
  orientation?: "horizontal" | "vertical";
  variant?: "dial" | "input" | "scroll";
}

export interface TimePickerInlineProps extends SharedProps {
  defaultValue?: TimeValue;
  disabled?: boolean;
  onChange?: (value: TimeValue) => void;
  variant?: "scroll" | "input";
}

const clockIcon = (
  <svg aria-hidden className="h-6 w-6 fill-current" viewBox="0 0 24 24">
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z" />
  </svg>
);

const HOURS_12 = Array.from({length: 12}, (_, i) => i + 1);
const HOURS_24 = Array.from({length: 24}, (_, i) => i);
const MINUTES = Array.from({length: 60}, (_, i) => i);
const format = (n: number) => String(n).padStart(2, "0");

function TimePicker({
  input,
  isVisible,
  onClose,
  onConfirm,
  value,
  variant = input ? "input" : "dial",
  ...props
}: TimePickerProps) {
  return (
    <Dialog
      className="w-auto max-w-full min-w-0 bg-surface-container p-3 max-[335px]:p-1"
      isVisible={isVisible}
      onClose={onClose}>
      <Dialog.Header
        className="sr-only"
        headline={props.labels?.supporting ?? TIME_LABELS.supporting}
      />
      <Picker
        {...props}
        defaultValue={value}
        modal={{onClose, onConfirm}}
        variant={variant}
      />
    </Dialog>
  );
}

function Inline({variant = "scroll", ...props}: TimePickerInlineProps) {
  return <Picker {...props} variant={variant} />;
}

interface PickerProps extends Omit<TimePickerInlineProps, "variant"> {
  variant: NonNullable<TimePickerProps["variant"]>;
  modal?: Pick<TimePickerProps, "onClose" | "onConfirm">;
  orientation?: TimePickerProps["orientation"];
}

function Picker({
  defaultValue = {hours: 12, minutes: 0},
  disabled,
  hourCycle = 12,
  labels,
  modal,
  onChange,
  orientation = "vertical",
  value,
  variant,
}: PickerProps) {
  const l = {...TIME_LABELS, ...labels};
  const [time, setTime] = useControlled(value, defaultValue);
  const [field, setField] = useState<"hour" | "minute">("hour");
  const [input, setInput] = useState(variant === "input");
  const [hourError, setHourError] = useState(false);
  const [minuteError, setMinuteError] = useState(false);
  const fields = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const group = useId();
  const inlineLabel = useId();
  const toggled = useRef(false);
  const isModal = !!modal;
  const useDial = isModal && variant !== "scroll";
  const showDial = useDial && !input;
  const horizontal = showDial && orientation === "horizontal";
  const pm = time.hours >= 12;
  const hour = hourCycle === 24 ? time.hours : time.hours % 12 || 12;
  const invalid = hourError || minuteError;

  // The shared Dialog focus trap looks for [autofocus] before focusing its panel.
  useIsomorphicLayoutEffect(() => {
    const first = fields.current?.querySelector<HTMLElement>(
      'input,button,[role="spinbutton"]',
    );
    if (toggled.current) {
      first?.focus();
      toggled.current = false;
    } else if (isModal) first?.setAttribute("autofocus", "");
  }, [input, isModal]);

  const toggle = () => {
    toggled.current = true;
    setHourError(false);
    setMinuteError(false);
    setInput(!input);
  };
  const update = (next: TimeValue) => {
    setTime(next);
    onChange?.(next);
  };
  const setHour = (n: number) =>
    update({...time, hours: hourCycle === 24 ? n : (n % 12) + (pm ? 12 : 0)});
  const setMinute = (n: number) => update({...time, minutes: n});
  const confirm = () => {
    if (!modal || invalid) return;
    modal.onConfirm?.(time);
    modal.onClose();
  };

  const renderField = (type: "hour" | "minute") => {
    const isHour = type === "hour";
    const control = {
      className: cn(
        "h-[120px] min-w-[100px]",
        showDial && !horizontal && hourCycle === 24 && "min-w-[132px]",
      ),
      disabled,
      format,
      label: l[type],
      onChange: isHour ? setHour : setMinute,
      value: isHour ? hour : time.minutes,
      values: isHour ? (hourCycle === 12 ? HOURS_12 : HOURS_24) : MINUTES,
    };
    if (input)
      return (
        <FieldInput
          {...control}
          error={isHour ? l.hourError : l.minuteError}
          digits={2}
          onCommit={() => {
            if (isHour) fields.current?.querySelectorAll("input")[1]?.focus();
            else if (modal) confirm();
            else toggle();
          }}
          onInvalidChange={isHour ? setHourError : setMinuteError}
        />
      );
    if (!showDial) return <Wheel {...control} loop onEdit={toggle} />;
    return (
      <button
        aria-label={`${l[type]} ${format(control.value)}`}
        aria-pressed={field === type}
        className={cn(
          control.className,
          "state-layer cursor-pointer rounded-large bg-surface-container-lowest text-display-large font-bold tabular-nums",
          field === type
            ? "text-primary outline-2 -outline-offset-2 outline-primary"
            : "text-on-surface",
        )}
        onClick={() => {
          setField(type);
          dial.current?.focus();
        }}
        onKeyDown={(event) => {
          if (
            !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
              event.key,
            )
          )
            return;
          event.preventDefault();
          const next = isHour ? "minute" : "hour";
          setField(next);
          fields.current?.querySelectorAll("button")[isHour ? 1 : 0]?.focus();
        }}
        type="button">
        {format(control.value)}
      </button>
    );
  };

  const modeToggle = useDial ? (
    <IconButton
      aria-label={input ? l.switchToDial : l.switchToInput}
      icon={input ? clockIcon : keyboardIcon}
      onClick={toggle}
      variant="standard"
    />
  ) : (
    <ModeToggle
      disabled={disabled}
      input={input}
      labels={l}
      onToggle={toggle}
    />
  );

  return (
    <div
      className={cn(
        "flex w-fit max-w-full flex-col gap-3",
        horizontal && "p-3 max-[640px]:p-0",
      )}
      role={modal ? undefined : "group"}
      aria-labelledby={modal ? undefined : inlineLabel}>
      {!modal && (
        <span id={inlineLabel} className="sr-only">
          {l.supporting}
        </span>
      )}
      <div
        className={cn(
          "flex items-center gap-y-3",
          !horizontal && (modal ? "gap-x-3" : "gap-x-1"),
          horizontal
            ? "flex-wrap justify-center gap-x-13"
            : showDial
              ? "flex-col"
              : "flex-wrap",
        )}>
        <div
          className={cn(
            "flex items-center gap-1",
            horizontal && "flex-col gap-2",
          )}>
          <div className="flex items-start" ref={fields}>
            {renderField("hour")}
            <span
              aria-hidden
              className="flex h-[120px] w-4 items-center justify-center text-display-large font-bold text-on-surface">
              :
            </span>
            {renderField("minute")}
          </div>
          {hourCycle === 12 && (
            <div
              aria-label={`${l.am} / ${l.pm}`}
              className={cn(
                "flex gap-1",
                horizontal ? "h-12 gap-2" : "h-[120px] flex-col",
              )}
              role="radiogroup">
              {[false, true].map((isPm) => (
                <label
                  key={String(isPm)}
                  className={cn(
                    "flex flex-1",
                    horizontal ? "w-[100px]" : modal ? "w-14" : "w-12",
                  )}>
                  <input
                    checked={isPm === pm}
                    className="peer sr-only"
                    disabled={disabled}
                    name={group}
                    onChange={() =>
                      update({
                        ...time,
                        hours: (time.hours % 12) + (isPm ? 12 : 0),
                      })
                    }
                    type="radio"
                    value={isPm ? "pm" : "am"}
                  />
                  <span
                    className={cn(
                      "state-layer flex w-full cursor-pointer items-center justify-center rounded-full bg-surface-container-lowest text-title-medium text-on-surface-variant transition-[border-radius] peer-checked:bg-primary-container peer-checked:font-bold peer-checked:text-on-primary-container peer-focus-visible:outline-2 peer-focus-visible:outline-secondary peer-disabled:cursor-not-allowed peer-disabled:opacity-38 motion-reduce:transition-none",
                      modal && !horizontal
                        ? "peer-checked:rounded-large"
                        : "peer-checked:rounded-medium",
                    )}>
                    {isPm ? l.pm : l.am}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>
        {showDial ? (
          <ClockDial
            field={field}
            hourCycle={hourCycle}
            label={l[field]}
            onChange={field === "hour" ? setHour : setMinute}
            onSelect={() => {
              if (field === "hour") setField("minute");
              else fields.current?.querySelectorAll("button")[1]?.focus();
            }}
            period={pm ? l.pm : l.am}
            ref={dial}
            value={field === "hour" ? hour : time.minutes}
          />
        ) : null}
        {!modal && (
          // Reserve the 48px hit target around the 40px icon button so
          // its edges stay inside the row, including when it wraps.
          <div className="flex size-12 shrink-0 items-center justify-center">
            {modeToggle}
          </div>
        )}
      </div>
      {modal && (
        <div className="flex items-center justify-between">
          {modeToggle}
          <div className="flex gap-2">
            <Button onClick={modal.onClose} variant="text">
              {l.cancel}
            </Button>
            <Button disabled={invalid} onClick={confirm} variant="text">
              {l.confirm}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

TimePicker.Inline = Inline;
export {TimePicker};
