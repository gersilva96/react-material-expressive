import {shallowRef, type VNodeChild} from "vue";
import {
  copyContent,
  defineControl,
  useAfterPatch,
  useDraft,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {useDismissable} from "../_useDismissable";
import {useRipple} from "../../utils/_ripple";
export interface SnackbarLabels {
  /** aria-label for the dismiss (close) button. Default "Dismiss". */
  dismiss?: string;
}
const SNACKBAR_LABELS: Required<SnackbarLabels> = {
  dismiss: "Dismiss",
};
export interface SnackbarProps {
  /** Optional action button label (rendered as an M3 text button). */
  actionLabel?: string;
  /** Stack long actions below the message, aligned to the trailing edge. */
  stacked?: boolean;
  /** Auto-close after N ms (calls onClose). Pauses on hover/focus. */
  autoHideDuration?: number;
  /** Extra trailing content (e.g. custom buttons). */
  button?: VNodeChild;
  class?: string;
  /** Custom close icon (defaults to an X). */
  closeIcon?: VNodeChild;
  isVisible: boolean;
  /** Customizable accessible names. */
  labels?: SnackbarLabels;
  onAction?: () => void;
  onClose?: () => void;
  /** Show the close icon button. */
  showClose?: boolean;
  text?: VNodeChild;
}
const CloseIcon = defineControl<Record<never, never>>("CloseIcon", () => {
  return () => {
    return (
      <svg
        aria-hidden="true"
        fill="none"
        height={24}
        viewBox="0 0 24 24"
        width={24}>
        <path
          d="m6 6 12 12M18 6 6 18"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-width={2}
        />
      </svg>
    );
  };
});

/**
 * M3 snackbar: shape extra-small, inverse-surface, min height 48, width
 * 344–600, body-medium. Action and close render as real M3 buttons
 * recolored to inverse roles. `autoHideDuration` closes it automatically
 * and pauses while hovered or focused (M3 a11y guidance).
 */
const Snackbar = defineControl<SnackbarProps>("Snackbar", () => {
  useRipple();
  const readDismissable = useDismissable();
  const readPaused = useDraft<boolean>();
  const timer = shallowRef<ReturnType<typeof setTimeout> | null>(null);
  const syncTimer = useAfterPatch();
  return ({
    actionLabel,
    autoHideDuration,
    button,
    class: className,
    closeIcon,
    isVisible,
    labels,
    onAction,
    onClose,
    showClose,
    stacked,
    text,
  }) => {
    const l = {
      ...SNACKBAR_LABELS,
      ...labels,
    };
    const {exiting, mounted} = readDismissable(isVisible, 200);
    const [paused, setPaused] = readPaused(false);
    syncTimer(() => {
      // A removed action may never dispatch focusout or mouseleave.
      if (!isVisible) {
        if (paused) setPaused(false);
        return;
      }
      if (!autoHideDuration || !onClose || paused) return;
      timer.value = setTimeout(onClose, autoHideDuration);
      return () => {
        if (timer.value) clearTimeout(timer.value);
      };
    }, [autoHideDuration, isVisible, onClose, paused]);
    return (
      <>
        {/* Persistent polite live region: it stays mounted across the
         * snackbar's show/hide so a screen reader announces the message as
         * a CONTENT CHANGE — a region inserted already-populated is
         * announced unreliably. */}
        <div
          aria-atomic="true"
          aria-live="polite"
          class="sr-only"
          role="status">
          {isVisible ? copyContent(text) : ""}
        </div>
        {mounted ? (
          <div
            class={cn(
              "flex min-h-12 w-full max-w-[600px] items-center justify-between gap-2 rounded-extra-small bg-inverse-surface py-1 pr-2 pl-4 text-body-medium text-inverse-on-surface shadow-mm-3 sm:min-w-[344px]",
              stacked && "flex-col items-stretch",
              exiting ? "animate-snackbar-out" : "animate-snackbar-in",
              className,
            )}
            onFocusout={() => setPaused(false)}
            onFocusin={() => setPaused(true)}
            onMouseenter={() => setPaused(true)}
            onMouseleave={() => setPaused(false)}>
            {/* py-2.5 → 14dp effective vertical text padding with the
             * container py-1, so two-line snackbars reach 68dp (single
             * 48). */}
            <div class="flex py-2.5">{text}</div>
            <div class="flex shrink-0 flex-row items-center justify-end gap-1">
              {actionLabel ? (
                <button
                  class="btn text px-3 text-inverse-primary"
                  onClick={onAction}
                  type="button">
                  {actionLabel}
                </button>
              ) : null}
              {button}
              {showClose ? (
                <button
                  aria-label={l.dismiss}
                  class="iconBtn standard text-inverse-on-surface"
                  onClick={onClose}
                  type="button">
                  <span class="flex h-6 w-6 items-center justify-center leading-none">
                    {closeIcon ?? <CloseIcon />}
                  </span>
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </>
    );
  };
});
export {Snackbar};
