import {type VNodeChild} from "vue";
import {
  defineControl,
  useAfterPatch,
  useDraft,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
import Button from "../button/Button.vue";
import {IconButton} from "../button/IconButton";
import {useDateLocale} from "./_useDateLocale";
import {DateInput, calendarIcon, editIcon} from "./_DateInput";
import {Dialog} from "../dialogs/Dialog";
import {DialogContext} from "../dialogs/_context";
import {Calendar, type CalendarLabels} from "./_Calendar";
import {
  formatHeadline,
  isBefore,
  selectRangeDay,
} from "@material-expressive/core/dates";
export type DateRange = [Date | null, Date | null];
export interface DateRangePickerLabels extends CalendarLabels {
  /** Cancel action. Default "Cancel". */
  cancel?: VNodeChild;
  close?: string;
  save?: VNodeChild;
  /** Confirm/commit action. Default "OK". */
  confirm?: VNodeChild;
  /** Placeholder for an unset end date. Default "End". */
  end?: string;
  /** Placeholder for an unset start date. Default "Start". */
  start?: string;
  /** Supporting line above the headline. Default "Select range". */
  supporting?: VNodeChild;
  invalidDate?: string;
  invalidRange?: string;
  switchToCalendar?: string;
  switchToInput?: string;
}
const RANGE_LABELS: Required<DateRangePickerLabels> = {
  cancel: "Cancel",
  close: "Close",
  save: "Save",
  confirm: "OK",
  end: "End",
  nextMonth: "Next month",
  previousMonth: "Previous month",
  selectYear: "Select year",
  selectMonth: "Select month",
  invalidDate: "Enter a valid date",
  invalidRange: "End must be on or after start",
  switchToCalendar: "Switch to calendar",
  switchToInput: "Switch to keyboard input",
  start: "Start",
  supporting: "Select range",
};
export interface DateRangePickerProps {
  /** Full-screen range editor with vertically scrolling months. */
  fullScreen?: boolean;
  input?: boolean;
  isVisible: boolean;
  labels?: DateRangePickerLabels;
  locale?: string;
  max?: Date | null;
  min?: Date | null;
  onClose: () => void;
  /** Commit (OK button). */
  onConfirm?: (range: DateRange) => void;
  value?: DateRange;
  weekStartsOn?: number;
}

/**
 * M3 modal date range picker: drafts a start/end pair (first tap sets the
 * start, the next sets the end) with the days between highlighted in
 * secondary-container. Full-screen mode keeps Save visible above the calendar.
 */
const DateRangePicker = defineControl<DateRangePickerProps>(
  "DateRangePicker",
  () => {
    const dateLocale = useDateLocale();
    return (props) => {
      return (
        <Dialog
          fullScreen={props.fullScreen}
          class={
            props.fullScreen ? "gap-0" : "w-90 max-w-none min-w-0 gap-0 p-0"
          }
          isVisible={props.isVisible}
          onClose={props.onClose}>
          <DateRangeBody {...props} locale={dateLocale(props.locale)} />
        </Dialog>
      );
    };
  },
  "confirm",
);
const DateRangeBody = defineControl<DateRangePickerProps>(
  "DateRangeBody",
  () => {
    const readStart = useDraft<Date | null>();
    const readEnd = useDraft<Date | null>();
    const readInputMode = useDraft<boolean>();
    const readInvalidStart = useDraft<boolean>();
    const readInvalidEnd = useDraft<boolean>();
    const context = DialogContext.read();
    const syncAfterRender = useAfterPatch();
    return ({
      fullScreen,
      input,
      labels,
      locale,
      max,
      min,
      onClose,
      onConfirm,
      value = [null, null],
      weekStartsOn,
    }) => {
      const l = {
        ...RANGE_LABELS,
        ...labels,
      };
      const [start, setStart] = readStart(value[0]);
      const [end, setEnd] = readEnd(value[1]);
      const [inputMode, setInputMode] = readInputMode(!!input);
      const [invalidStart, setInvalidStart] = readInvalidStart(false);
      const [invalidEnd, setInvalidEnd] = readInvalidEnd(false);
      const reversed = !!(start && end && isBefore(end, start));
      const shared = {
        locale,
        min,
        max,
        invalidDate: l.invalidDate,
      };
      // Name the dialog by its supporting line ("Select range").
      const {headlineId, setLabelled} = context.value;
      syncAfterRender(() => {
        setLabelled?.(true);
        return () => setLabelled?.(false);
      }, [setLabelled]);
      const select = (d: Date) => {
        const [nextStart, nextEnd] = selectRangeDay(start, end, d);
        setStart(nextStart);
        setEnd(nextEnd);
      };
      const headline =
        start && end
          ? `${formatHeadline(start, locale)} – ${formatHeadline(end, locale)}`
          : start
            ? `${formatHeadline(start, locale)} – ${l.end}`
            : `${l.start} – ${l.end}`;
      const confirm = (
        <Button
          disabled={!start || !end || invalidStart || invalidEnd || reversed}
          onClick={() => {
            onConfirm?.([start, end]);
            onClose();
          }}
          variant="text">
          {fullScreen ? l.save : l.confirm}
        </Button>
      );
      return (
        <div class={cn("flex flex-col", fullScreen && "h-full min-h-[360px]")}>
          {fullScreen && (
            <div class="flex shrink-0 items-center justify-between px-3 py-2">
              <IconButton
                variant="standard"
                aria-label={l.close}
                onClick={onClose}
                icon={
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    class="size-6 stroke-current"
                    stroke-width={2}>
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                }
              />
              {confirm}
            </div>
          )}
          <div class="flex shrink-0 flex-col gap-1 px-6 pt-4 pb-3">
            <span
              class="text-label-large text-on-surface-variant"
              id={headlineId}>
              {l.supporting}
            </span>
            <div class="flex items-center justify-between">
              <h2 class="text-title-large text-on-surface-variant">
                {headline}
              </h2>
              <IconButton
                aria-label={inputMode ? l.switchToCalendar : l.switchToInput}
                icon={inputMode ? calendarIcon : editIcon}
                variant="standard"
                onClick={() => {
                  setInvalidStart(false);
                  setInvalidEnd(false);
                  if (reversed) setEnd(null);
                  setInputMode(!inputMode);
                }}
              />
            </div>
          </div>
          <div class="h-px w-full bg-outline-variant" />
          <div
            class={cn(
              "py-2",
              fullScreen
                ? "mx-auto min-h-0 w-full max-w-[560px] flex-1"
                : "min-h-[300px]",
            )}>
            {inputMode ? (
              <div class="flex flex-col gap-4 px-6 py-2">
                <DateInput
                  {...shared}
                  label={l.start}
                  value={start}
                  onChange={setStart}
                  onInvalidChange={setInvalidStart}
                />
                <DateInput
                  {...shared}
                  label={l.end}
                  value={end}
                  onChange={setEnd}
                  onInvalidChange={setInvalidEnd}
                  error={reversed}
                  errorText={l.invalidRange}
                />
              </div>
            ) : (
              <Calendar
                labels={l}
                locale={locale}
                max={max}
                min={min}
                onSelect={select}
                range
                scrollMonths={fullScreen}
                rangeEnd={end}
                rangeStart={start}
                weekStartsOn={weekStartsOn}
              />
            )}
          </div>
          {!fullScreen && (
            <div class="flex justify-end gap-2 px-6 pt-2 pb-4">
              <Button onClick={onClose} variant="text">
                {l.cancel}
              </Button>
              {confirm}
            </div>
          )}
        </div>
      );
    };
  },
);
export {DateRangePicker};
