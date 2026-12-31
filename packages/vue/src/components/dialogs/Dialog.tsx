import {shallowRef, type VNodeChild, useId} from "vue";
import {defineControl, useDraft} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {useDismissable} from "../_useDismissable";
import {useScrollLock} from "../_useScrollLock";
import {useFocusTrap} from "../_useFocusTrap";
import {DialogContext} from "./_context";
import {DialogBody} from "./DialogBody";
import {DialogFooter} from "./DialogFooter";
import {DialogHeader} from "./DialogHeader";
export interface DialogProps {
  children?: VNodeChild;
  class?: string;
  /** Close on scrim click / Escape. Default true. */
  dismissable?: boolean;
  fullScreen?: boolean;
  isVisible: boolean;
  /** Accessible name used when no Dialog.Header headline is rendered. */
  label?: string;
  onClose: () => void;
}

/**
 * M3 modal dialog: shape extra-large (28), 280–560dp wide, container
 * surface-container-high, 32% scrim. Mounts/unmounts with enter/exit
 * animations; compose content with Dialog.Header / Dialog.Body /
 * Dialog.Footer.
 */
const DialogRoot = defineControl<DialogProps>("Dialog", () => {
  const readDismissable = useDismissable();
  const panel = shallowRef<HTMLDivElement | null>(null);
  const headlineId = useId();
  const readLabelled = useDraft<boolean>();
  const readScrollLock = useScrollLock();
  const readFocusTrap = useFocusTrap();
  return ({
    children,
    class: className,
    dismissable = true,
    fullScreen = false,
    isVisible,
    label,
    onClose,
  }) => {
    // @material/web dialog: open 500ms emphasized, close 150ms accelerate.
    const {exiting, mounted} = readDismissable(isVisible, 150);

    // Names the dialog after its headline (Dialog.Header — or a picker header
    // — stamps this id on its heading) — mw's aria-labelledby behaviour. When
    // nothing carries the id, fall back to the `label` prop as aria-label.

    const [labelled, setLabelled] = readLabelled(false);
    readScrollLock(mounted);

    // mw's <dialog>.showModal() moves focus into the dialog, traps Tab and
    // restores focus on close; this div-based panel replicates that.
    const trapTab = readFocusTrap(
      panel,
      mounted,
      undefined,
      isVisible && dismissable ? onClose : undefined,
    );
    if (!mounted) return null;
    const handleScrim = () => {
      if (dismissable) onClose();
    };
    return (
      <div
        class={cn(
          "fixed inset-0 z-[var(--md-sys-z-modal)] flex items-center justify-center",
          !fullScreen && "bg-scrim/32 p-4",
          exiting ? "animate-scrim-out" : "animate-scrim-in",
        )}
        onClick={handleScrim}>
        <div
          aria-label={!labelled ? label : undefined}
          aria-labelledby={labelled ? headlineId : undefined}
          aria-modal="true"
          class={cn(
            fullScreen
              ? "flex h-full w-full flex-col gap-4 overflow-y-auto bg-surface-container-high text-on-surface outline-none"
              : "flex max-h-[calc(100vh-48px)] w-full max-w-[560px] min-w-[280px] flex-col gap-4 overflow-y-auto rounded-extra-large bg-surface-container-high p-6 text-on-surface shadow-mm-3 outline-none",
            exiting ? "animate-dialog-out" : "animate-dialog-in",
            className,
          )}
          onClick={(event: MouseEvent) => event.stopPropagation()}
          onKeydown={trapTab}
          ref={panel}
          role="dialog"
          tabindex={-1}>
          <DialogContext.Provider
            value={{
              headlineId,
              setLabelled,
            }}>
            {children}
          </DialogContext.Provider>
        </div>
      </div>
    );
  };
});
const Dialog: typeof DialogRoot & {
  Header: typeof DialogHeader;
  Body: typeof DialogBody;
  Footer: typeof DialogFooter;
} = Object.assign(DialogRoot, {
  Header: DialogHeader,
  Body: DialogBody,
  Footer: DialogFooter,
});

export {Dialog};
