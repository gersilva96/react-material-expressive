import {shallowRef, type VNodeChild, useId} from "vue";
import {defineControl} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {useDismissable} from "../_useDismissable";
import {useScrollLock} from "../_useScrollLock";
import {useFocusTrap} from "../_useFocusTrap";
import {IconButton} from "../button/IconButton";
export interface SideSheetLabels {
  /** aria-label for the default close button. Default "Close". */
  close?: string;
  /** Accessible name for the sheet when no `title` is rendered.
   * Default "Side sheet". */
  label?: string;
}
const SIDE_SHEET_LABELS: Required<SideSheetLabels> = {
  close: "Close",
  label: "Side sheet",
};
export interface SideSheetProps {
  children?: VNodeChild;
  class?: string;
  /** true renders the default close icon button; pass a node for a
   * custom one. */
  closeButton?: boolean | VNodeChild;
  isVisible?: boolean;
  /** Standard sheets participate in layout and leave the page interactive. */
  variant?: "modal" | "standard";
  /** Customizable accessible names. */
  labels?: SideSheetLabels;
  onClose?: () => void;
  /** Header title (title-large). */
  title?: VNodeChild;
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
 * M3 modal side sheet: docked right, width up to 400, large start corners,
 * surface-container-low, 32% scrim, slides in from the right and animates
 * out before unmounting.
 */
const SideSheet = defineControl<SideSheetProps>("SideSheet", () => {
  const readDismissable = useDismissable();
  const panel = shallowRef<HTMLElement | null>(null);
  const readFocusTrap = useFocusTrap();
  const titleId = useId();
  const readScrollLock = useScrollLock();
  return ({
    children,
    class: className,
    closeButton,
    isVisible = false,
    variant = "modal",
    labels,
    onClose,
    title,
  }) => {
    const modal = variant === "modal";
    const {exiting, mounted} = readDismissable(isVisible, 200);
    const l = {
      ...SIDE_SHEET_LABELS,
      ...labels,
    };
    const trapTab = readFocusTrap(
      panel,
      modal && mounted,
      undefined,
      isVisible ? onClose : undefined,
    );
    readScrollLock(modal && mounted);
    if (!mounted) return null;
    const content = (
      <aside
        aria-label={!title ? l.label : undefined}
        aria-labelledby={title ? titleId : undefined}
        aria-modal={modal || undefined}
        class={cn(
          modal
            ? "flex h-full w-[360px] max-w-[90vw] flex-col overflow-y-auto rounded-l-large bg-surface-container-low p-6 text-on-surface shadow-mm-1 sm:w-[400px]"
            : "flex h-full w-[360px] max-w-full flex-col overflow-y-auto bg-surface p-6 text-on-surface",
          exiting ? "animate-transition-right-out" : "animate-transition-right",
          className,
        )}
        onClick={modal ? (event) => event.stopPropagation() : undefined}
        onKeydown={modal ? trapTab : undefined}
        ref={panel}
        role={modal ? "dialog" : undefined}
        tabindex={modal ? -1 : undefined}>
        {title || closeButton ? (
          <div class="mb-4 flex w-full items-center justify-between gap-3">
            <div
              class="flex w-full justify-start text-title-large text-on-surface-variant"
              id={titleId}>
              {title}
            </div>
            {closeButton === true ? (
              <IconButton
                aria-label={l.close}
                icon={<CloseIcon />}
                onClick={onClose}
                variant="standard"
              />
            ) : (
              closeButton
            )}
          </div>
        ) : null}
        {children}
      </aside>
    );
    if (!modal) return content;
    return (
      <div
        class={cn(
          "fixed inset-0 z-[var(--md-sys-z-modal)] flex justify-end bg-scrim/32",
          exiting ? "animate-scrim-sheet-out" : "animate-scrim-sheet-in",
        )}
        onClick={onClose}>
        {content}
      </div>
    );
  };
});
export {SideSheet};
