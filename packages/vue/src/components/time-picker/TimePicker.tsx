import {shallowRef, type VNodeChild, useId} from "vue";
import {
  defineControl,
  useAfterPatch,
  useDraft,
  useControlled,
} from "../../composables/control";
import {
  displayHour,
  hourOfDay,
  timeValues,
  formatTimePart as format,
} from "@material-expressive/core/time";
import {cn} from "../../utils/helpers";
import Button from "../button/Button.vue";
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
  cancel?: VNodeChild;
  confirm?: VNodeChild;
  hour?: string;
  hourError?: string;
  minute?: string;
  minuteError?: string;
  pm?: string;
  /** Accessible name of the picker. Expressive omits the visible headline. */
  supporting?: VNodeChild;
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
  <svg aria-hidden="true" class="h-6 w-6 fill-current" viewBox="0 0 24 24">
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z" />
  </svg>
);
const TimePickerRoot = defineControl<TimePickerProps>(
  "TimePicker",
  () => {
    return ({
      input,
      isVisible,
      onClose,
      onConfirm,
      value,
      variant = input ? "input" : "dial",
      ...props
    }) => {
      return (
        <Dialog
          class="w-auto max-w-full min-w-0 bg-surface-container p-3 max-[335px]:p-1"
          isVisible={isVisible}
          onClose={onClose}>
          <Dialog.Header
            class="sr-only"
            headline={props.labels?.supporting ?? TIME_LABELS.supporting}
          />
          <Picker
            {...props}
            defaultValue={value}
            modal={{
              onClose,
              onConfirm,
            }}
            variant={variant}
          />
        </Dialog>
      );
    };
  },
  "confirm",
);
const Inline = defineControl<TimePickerInlineProps>(
  "Inline",
  () => {
    return ({variant = "scroll", ...props}) => {
      return <Picker {...props} variant={variant} />;
    };
  },
  "value",
);
interface PickerProps extends Omit<TimePickerInlineProps, "variant"> {
  variant: NonNullable<TimePickerProps["variant"]>;
  modal?: Pick<TimePickerProps, "onClose" | "onConfirm">;
  orientation?: TimePickerProps["orientation"];
}
const Picker = defineControl<PickerProps>("Picker", () => {
  const readTime = useControlled<TimeValue>();
  const readField = useDraft<"hour" | "minute">();
  const readInput = useDraft<boolean>();
  const readHourError = useDraft<boolean>();
  const readMinuteError = useDraft<boolean>();
  const fields = shallowRef<HTMLDivElement | null>(null);
  const dial = shallowRef<HTMLDivElement | null>(null);
  const group = useId();
  const inlineLabel = useId();
  const toggled = shallowRef(false);
  const syncAfterRender = useAfterPatch();
  return ({
    defaultValue = {
      hours: 12,
      minutes: 0,
    },
    disabled,
    hourCycle = 12,
    labels,
    modal,
    onChange,
    orientation = "vertical",
    value,
    variant,
  }) => {
    const l = {
      ...TIME_LABELS,
      ...labels,
    };
    const [time, setTime] = readTime(value, defaultValue);
    const [field, setField] = readField("hour");
    const [input, setInput] = readInput(variant === "input");
    const [hourError, setHourError] = readHourError(false);
    const [minuteError, setMinuteError] = readMinuteError(false);
    const isModal = !!modal;
    const useDial = isModal && variant !== "scroll";
    const showDial = useDial && !input;
    const horizontal = showDial && orientation === "horizontal";
    const {hour, pm} = displayHour(time.hours, hourCycle);
    const invalid = hourError || minuteError;

    // The shared Dialog focus trap looks for [autofocus] before focusing its panel.
    syncAfterRender(() => {
      const first = fields.value?.querySelector<HTMLElement>(
        'input,button,[role="spinbutton"]',
      );
      if (toggled.value) {
        first?.focus();
        toggled.value = false;
      } else if (isModal) first?.setAttribute("autofocus", "");
    }, [input, isModal]);
    const toggle = () => {
      toggled.value = true;
      setHourError(false);
      setMinuteError(false);
      setInput(!input);
    };
    const update = (next: TimeValue) => {
      setTime(next);
      onChange?.(next);
    };
    const setHour = (n: number) =>
      update({
        ...time,
        hours: hourOfDay(n, hourCycle, pm),
      });
    const setMinute = (n: number) =>
      update({
        ...time,
        minutes: n,
      });
    const confirm = () => {
      if (!modal || invalid) return;
      modal.onConfirm?.(time);
      modal.onClose();
    };
    const renderField = (type: "hour" | "minute") => {
      const isHour = type === "hour";
      const control = {
        class: cn(
          "h-[120px] min-w-[100px]",
          showDial && !horizontal && hourCycle === 24 && "min-w-[132px]",
        ),
        disabled,
        format,
        label: l[type],
        onChange: isHour ? setHour : setMinute,
        value: isHour ? hour : time.minutes,
        values: timeValues(type, hourCycle),
      };
      if (input)
        return (
          <FieldInput
            {...control}
            error={isHour ? l.hourError : l.minuteError}
            digits={2}
            onCommit={() => {
              if (isHour) fields.value?.querySelectorAll("input")[1]?.focus();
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
          class={cn(
            control.class,
            "state-layer cursor-pointer rounded-large bg-surface-container-lowest text-display-large font-bold tabular-nums",
            field === type
              ? "text-primary outline-2 -outline-offset-2 outline-primary"
              : "text-on-surface",
          )}
          onClick={() => {
            setField(type);
            dial.value?.focus();
          }}
          onKeydown={(event) => {
            if (
              !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
                event.key,
              )
            )
              return;
            event.preventDefault();
            const next = isHour ? "minute" : "hour";
            setField(next);
            fields.value?.querySelectorAll("button")[isHour ? 1 : 0]?.focus();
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
        class={cn(
          "flex w-fit max-w-full flex-col gap-3",
          horizontal && "p-3 max-[640px]:p-0",
        )}
        role={modal ? undefined : "group"}
        aria-labelledby={modal ? undefined : inlineLabel}>
        {!modal && (
          <span id={inlineLabel} class="sr-only">
            {l.supporting}
          </span>
        )}
        <div
          class={cn(
            "flex items-center gap-y-3",
            !horizontal && (modal ? "gap-x-3" : "gap-x-1"),
            horizontal
              ? "flex-wrap justify-center gap-x-13"
              : showDial
                ? "flex-col"
                : "flex-wrap",
          )}>
          <div
            class={cn(
              "flex items-center gap-1",
              horizontal && "flex-col gap-2",
            )}>
            <div class="flex items-start" ref={fields}>
              {renderField("hour")}
              <span
                aria-hidden="true"
                class="flex h-[120px] w-4 items-center justify-center text-display-large font-bold text-on-surface">
                :
              </span>
              {renderField("minute")}
            </div>
            {hourCycle === 12 && (
              <div
                aria-label={`${l.am} / ${l.pm}`}
                class={cn(
                  "flex gap-1",
                  horizontal ? "h-12 gap-2" : "h-[120px] flex-col",
                )}
                role="radiogroup">
                {[false, true].map((isPm) => (
                  <label
                    key={String(isPm)}
                    class={cn(
                      "flex flex-1",
                      horizontal ? "w-[100px]" : modal ? "w-14" : "w-12",
                    )}>
                    <input
                      checked={isPm === pm}
                      class="peer sr-only"
                      disabled={disabled}
                      name={group}
                      onInput={() =>
                        update({
                          ...time,
                          hours: hourOfDay(time.hours, 12, isPm),
                        })
                      }
                      type="radio"
                      value={isPm ? "pm" : "am"}
                    />
                    <span
                      class={cn(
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
                else fields.value?.querySelectorAll("button")[1]?.focus();
              }}
              period={pm ? l.pm : l.am}
              ref={dial}
              value={field === "hour" ? hour : time.minutes}
            />
          ) : null}
          {!modal && (
            // Reserve the 48px hit target around the 40px icon button so
            // its edges stay inside the row, including when it wraps.
            <div class="flex size-12 shrink-0 items-center justify-center">
              {modeToggle}
            </div>
          )}
        </div>
        {modal && (
          <div class="flex items-center justify-between">
            {modeToggle}
            <div class="flex gap-2">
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
  };
});
const TimePicker: typeof TimePickerRoot & {Inline: typeof Inline} =
  Object.assign(TimePickerRoot, {Inline: Inline});
export {TimePicker};
