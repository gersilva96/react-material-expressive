import {ReactNode, useContext, useEffect, useId, useRef, useState} from "react";
import {cn} from "../../utils/helpers";
import {Button} from "../button/Button";
import {Dialog} from "../dialogs/Dialog";
import {DialogContext} from "../dialogs/_context";
import {IconButton} from "../button/IconButton";
import {DateInput, calendarIcon, editIcon} from "./_DateInput";
import {useControlled} from "../../utils/_useControlled";
import {useOutsideClose} from "../_useOutsideClose";
import {Calendar, type CalendarLabels} from "./_Calendar";
import {formatHeadline} from "@material-expressive/core/dates";

export interface DatePickerLabels extends CalendarLabels {
  /** Cancel action. Default "Cancel". */
  cancel?: ReactNode;
  /** Confirm/commit action. Default "OK". */
  confirm?: ReactNode;
  /** Field label in keyboard-input mode. Default "Date". */
  inputLabel?: string;
  /** Input hint. The default follows locale order. */
  inputPlaceholder?: string;
  invalidDate?: string;
  /** Supporting line above the headline. Default "Select date". */
  supporting?: ReactNode;
  /** Toggle aria-label while in input mode. Default "Switch to calendar". */
  switchToCalendar?: string;
  /** Toggle aria-label while in calendar mode. Default "Switch to keyboard input". */
  switchToInput?: string;
}

const DATE_LABELS: Required<DatePickerLabels> = {
  cancel: "Cancel",
  confirm: "OK",
  inputLabel: "Date",
  inputPlaceholder: "",
  invalidDate: "Enter a valid date",
  nextMonth: "Next month",
  previousMonth: "Previous month",
  selectYear: "Select year",
  selectMonth: "Select month",
  supporting: "Select date",
  switchToCalendar: "Switch to calendar",
  switchToInput: "Switch to keyboard input",
};

export interface DatePickerProps {
  /** Start in keyboard-input mode. */
  input?: boolean;
  isVisible: boolean;
  /** Customizable text and accessible names. */
  labels?: DatePickerLabels;
  locale?: string;
  max?: Date | null;
  min?: Date | null;
  onClose: () => void;
  /** Commit (OK button). */
  onConfirm?: (date: Date | null) => void;
  value?: Date | null;
  /** 0 = Sunday … 6 = Saturday. */
  weekStartsOn?: number;
}

/**
 * M3 modal date picker: a 360×568 dialog (surface-container-high, level 3,
 * extra-large 28) with a 120dp headline header, a calendar/year grid and a
 * keyboard-input toggle. Selection is drafted and committed on OK.
 * `DatePicker.Docked` is the field-anchored dropdown variant.
 */
function DatePicker(props: DatePickerProps) {
  return (
    <Dialog
      className="w-90 max-w-none min-w-0 gap-0 p-0"
      isVisible={props.isVisible}
      onClose={props.onClose}>
      <DatePickerBody {...props} />
    </Dialog>
  );
}

// Lives inside the Dialog so it remounts each open, re-seeding the draft.
function DatePickerBody({
  input,
  labels,
  locale,
  max,
  min,
  onClose,
  onConfirm,
  value = null,
  weekStartsOn,
}: DatePickerProps) {
  const l = {...DATE_LABELS, ...labels};
  const [draft, setDraft] = useState<Date | null>(value);
  const [inputMode, setInputMode] = useState(!!input);
  const [invalid, setInvalid] = useState(false);
  // Name the dialog by its supporting line ("Select date").
  const {headlineId, setLabelled} = useContext(DialogContext);
  useEffect(() => {
    setLabelled?.(true);
    return () => setLabelled?.(false);
  }, [setLabelled]);

  const commit = () => {
    onConfirm?.(draft);
    onClose();
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex flex-col gap-1 px-6 pt-4 pb-3">
        <span
          className="text-label-large text-on-surface-variant"
          id={headlineId}>
          {l.supporting}
        </span>
        <div className="flex items-end justify-between">
          <h2 className="text-headline-large text-on-surface-variant">
            {draft ? formatHeadline(draft, locale) : "—"}
          </h2>
          <IconButton
            aria-label={inputMode ? l.switchToCalendar : l.switchToInput}
            icon={inputMode ? calendarIcon : editIcon}
            onClick={() => {
              setInvalid(false);
              setInputMode((m) => !m);
            }}
            variant="standard"
          />
        </div>
      </div>
      <div className="h-px w-full bg-outline-variant" />

      {/* Body */}
      <div className="min-h-[300px] py-2">
        {inputMode ? (
          <div className="px-6 py-2">
            <DateInput
              label={l.inputLabel}
              placeholder={l.inputPlaceholder}
              invalidDate={l.invalidDate}
              locale={locale}
              min={min}
              max={max}
              value={draft}
              onChange={setDraft}
              onInvalidChange={setInvalid}
            />
          </div>
        ) : (
          <Calendar
            labels={l}
            locale={locale}
            max={max}
            min={min}
            onSelect={setDraft}
            value={draft}
            weekStartsOn={weekStartsOn}
          />
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 px-6 pt-2 pb-4">
        <Button onClick={onClose} variant="text">
          {l.cancel}
        </Button>
        <Button disabled={invalid} onClick={commit} variant="text">
          {l.confirm}
        </Button>
      </div>
    </div>
  );
}

export interface DatePickerDockedLabels extends CalendarLabels {
  /** Field label. Default "Date". */
  field?: string;
  /** Calendar-open button aria-label. Default "Open calendar". */
  openCalendar?: string;
  invalidDate?: string;
}

const DOCKED_LABELS: Required<DatePickerDockedLabels> = {
  field: "Date",
  nextMonth: "Next month",
  openCalendar: "Open calendar",
  invalidDate: "Enter a valid date",
  previousMonth: "Previous month",
  selectYear: "Select year",
  selectMonth: "Select month",
};

export interface DatePickerDockedProps {
  className?: string;
  error?: boolean;
  errorText?: ReactNode;
  labels?: DatePickerDockedLabels;
  locale?: string;
  max?: Date | null;
  min?: Date | null;
  onChange?: (date: Date | null) => void;
  supportingText?: ReactNode;
  value?: Date | null;
  weekStartsOn?: number;
}

/**
 * M3 docked date picker: an outlined field with a calendar icon that opens
 * a dropdown calendar anchored below it. Selection commits immediately.
 */
function DatePickerDocked({
  className,
  error,
  errorText,
  labels,
  locale,
  max,
  min,
  onChange,
  supportingText,
  value,
  weekStartsOn,
}: DatePickerDockedProps) {
  const l = {...DOCKED_LABELS, ...labels};
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const popupId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useControlled(value, null);
  const [invalid, setInvalid] = useState(false);
  const change = (next: Date | null) => {
    setSelected(next);
    onChange?.(next);
  };
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  useOutsideClose(ref, () => setOpen(false), open);

  return (
    <div
      className={cn("relative w-full", className)}
      ref={ref}
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      }}>
      <DateInput
        commitOnBlur
        calendarOpen={open}
        invalidDate={l.invalidDate || DOCKED_LABELS.invalidDate}
        locale={locale}
        max={max}
        min={min}
        onChange={change}
        onInvalidChange={setInvalid}
        error={error}
        errorText={errorText}
        label={l.field}
        rightElement={
          <button
            ref={trigger}
            aria-controls={open ? popupId : undefined}
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-label={l.openCalendar}
            className={cn(
              "state-layer flex h-10 w-10 cursor-pointer items-center justify-center rounded-full",
              error || invalid ? "text-error" : "text-on-surface-variant",
            )}
            onClick={() => setOpen((o) => !o)}
            type="button">
            {calendarIcon}
          </button>
        }
        supportingText={supportingText}
        value={selected}
      />
      {open ? (
        <div
          aria-label={l.field}
          className="animate-menu-in absolute top-full left-0 z-[var(--md-sys-z-dropdown)] mt-1 w-90 max-w-[calc(100vw-2rem)] overflow-hidden rounded-large bg-surface-container-high py-2 shadow-mm-3 [--menu-clip-bleed:-24px]"
          id={popupId}
          role="dialog">
          <Calendar
            labels={l}
            locale={locale}
            max={max}
            min={min}
            onSelect={(d) => {
              change(d);
              setInvalid(false);
              close();
            }}
            focusOnMount
            value={selected}
            weekStartsOn={weekStartsOn}
          />
        </div>
      ) : null}
    </div>
  );
}

DatePicker.Docked = DatePickerDocked;

export {DatePicker};
