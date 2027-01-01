import {shallowRef, type VNodeChild, useId} from "vue";
import {
  defineControl,
  useAfterPatch,
  useDraft,
  useControlled,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
import Button from "../button/Button.vue";
import {Dialog} from "../dialogs/Dialog";
import {DialogContext} from "../dialogs/_context";
import {IconButton} from "../button/IconButton";
import {useDateLocale} from "./_useDateLocale";
import {DateInput, calendarIcon, editIcon} from "./_DateInput";
import {useOutsideClose} from "../_useOutsideClose";
import {Calendar, type CalendarLabels} from "./_Calendar";
import {formatHeadline} from "@material-expressive/core/dates";
export interface DatePickerLabels extends CalendarLabels {
  /** Cancel action. Default "Cancel". */
  cancel?: VNodeChild;
  /** Confirm/commit action. Default "OK". */
  confirm?: VNodeChild;
  /** Field label in keyboard-input mode. Default "Date". */
  inputLabel?: string;
  /** Input hint. The default follows locale order. */
  inputPlaceholder?: string;
  invalidDate?: string;
  /** Supporting line above the headline. Default "Select date". */
  supporting?: VNodeChild;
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
const DatePickerRoot = defineControl<DatePickerProps>(
  "DatePicker",
  () => {
    const dateLocale = useDateLocale();
    return (props) => {
      return (
        <Dialog
          class="w-90 max-w-none min-w-0 gap-0 p-0"
          isVisible={props.isVisible}
          onClose={props.onClose}>
          <DatePickerBody {...props} locale={dateLocale(props.locale)} />
        </Dialog>
      );
    };
  },
  "confirm",
);

// Lives inside the Dialog so it remounts each open, re-seeding the draft.
const DatePickerBody = defineControl<DatePickerProps>("DatePickerBody", () => {
  const readDraft = useDraft<Date | null>();
  const readInputMode = useDraft<boolean>();
  const readInvalid = useDraft<boolean>();
  const context = DialogContext.read();
  const syncAfterRender = useAfterPatch();
  return ({
    input,
    labels,
    locale,
    max,
    min,
    onClose,
    onConfirm,
    value = null,
    weekStartsOn,
  }) => {
    const l = {
      ...DATE_LABELS,
      ...labels,
    };
    const [draft, setDraft] = readDraft(value);
    const [inputMode, setInputMode] = readInputMode(!!input);
    const [invalid, setInvalid] = readInvalid(false);
    // Name the dialog by its supporting line ("Select date").
    const {headlineId, setLabelled} = context.value;
    syncAfterRender(() => {
      setLabelled?.(true);
      return () => setLabelled?.(false);
    }, [setLabelled]);
    const commit = () => {
      onConfirm?.(draft);
      onClose();
    };
    return (
      <div class="flex flex-col">
        {/* Header */}
        <div class="flex flex-col gap-1 px-6 pt-4 pb-3">
          <span
            class="text-label-large text-on-surface-variant"
            id={headlineId}>
            {l.supporting}
          </span>
          <div class="flex items-end justify-between">
            <h2 class="text-headline-large text-on-surface-variant">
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
        <div class="h-px w-full bg-outline-variant" />

        {/* Body */}
        <div class="min-h-[300px] py-2">
          {inputMode ? (
            <div class="px-6 py-2">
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
        <div class="flex justify-end gap-2 px-6 pt-2 pb-4">
          <Button onClick={onClose} variant="text">
            {l.cancel}
          </Button>
          <Button disabled={invalid} onClick={commit} variant="text">
            {l.confirm}
          </Button>
        </div>
      </div>
    );
  };
});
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
  class?: string;
  error?: boolean;
  errorText?: VNodeChild;
  labels?: DatePickerDockedLabels;
  locale?: string;
  max?: Date | null;
  min?: Date | null;
  onChange?: (date: Date | null) => void;
  supportingText?: VNodeChild;
  value?: Date | null;
  weekStartsOn?: number;
}

/**
 * M3 docked date picker: an outlined field with a calendar icon that opens
 * a dropdown calendar anchored below it. Selection commits immediately.
 */
const DatePickerDocked = defineControl<DatePickerDockedProps>(
  "DatePickerDocked",
  () => {
    const dateLocale = useDateLocale();
    const readOpen = useDraft<boolean>();
    const ref = shallowRef<HTMLDivElement | null>(null);
    const popupId = useId();
    const trigger = shallowRef<HTMLButtonElement | null>(null);
    const readSelected = useControlled<Date | null>();
    const readInvalid = useDraft<boolean>();
    const readOutsideClose = useOutsideClose();
    return ({
      class: className,
      error,
      errorText,
      labels,
      locale: providedLocale,
      max,
      min,
      onChange,
      supportingText,
      value,
      weekStartsOn,
    }) => {
      const locale = dateLocale(providedLocale);
      const l = {
        ...DOCKED_LABELS,
        ...labels,
      };
      const [open, setOpen] = readOpen(false);
      const [selected, setSelected] = readSelected(value, null);
      const [invalid, setInvalid] = readInvalid(false);
      const change = (next: Date | null) => {
        setSelected(next);
        onChange?.(next);
      };
      const close = () => {
        setOpen(false);
        trigger.value?.focus();
      };
      readOutsideClose(ref, () => setOpen(false), open);
      return (
        <div
          class={cn("relative w-full", className)}
          ref={ref}
          onFocusout={(event) => {
            if (
              event.relatedTarget instanceof Node &&
              !(event.currentTarget as HTMLElement).contains(
                event.relatedTarget,
              )
            )
              setOpen(false);
          }}
          onKeydown={(event) => {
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
                class={cn(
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
              class="animate-menu-in absolute top-full left-0 z-[var(--md-sys-z-dropdown)] mt-1 w-90 max-w-[calc(100vw-2rem)] overflow-hidden rounded-large bg-surface-container-high py-2 shadow-mm-3 [--menu-clip-bleed:-24px]"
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
    };
  },
  "value",
);
const DatePicker: typeof DatePickerRoot & {Docked: typeof DatePickerDocked} =
  Object.assign(DatePickerRoot, {Docked: DatePickerDocked});
export {DatePicker};
