import {shallowRef, type VNodeChild} from "vue";
import {defineControl} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {useDismissable} from "../_useDismissable";
import {useScrollLock} from "../_useScrollLock";
import {useFocusTrap} from "../_useFocusTrap";
export interface BottomSheetProps {
  children?: VNodeChild;
  class?: string;
  /** Show the M3 drag handle (32x4). Default true. */
  dragHandle?: boolean;
  isVisible?: boolean;
  /** Standard sheets participate in layout and leave the page interactive. */
  variant?: "modal" | "standard";
  /** Accessible name for the sheet (it is a modal dialog). */
  label?: string;
  onClose?: () => void;
}

/**
 * M3 modal bottom sheet: extra-large top corners, surface-container-low,
 * 32% scrim, slides up and animates out before unmounting.
 */
const BottomSheet = defineControl<BottomSheetProps>("BottomSheet", () => {
  const readDismissable = useDismissable();
  const panel = shallowRef<HTMLDivElement | null>(null);
  const readFocusTrap = useFocusTrap();
  const readScrollLock = useScrollLock();
  return ({
    children,
    class: className,
    dragHandle = true,
    isVisible = false,
    variant = "modal",
    label,
    onClose,
  }) => {
    const modal = variant === "modal";
    const {exiting, mounted} = readDismissable(isVisible, 200);
    const trapTab = readFocusTrap(
      panel,
      modal && mounted,
      undefined,
      isVisible ? onClose : undefined,
    );
    readScrollLock(modal && mounted);
    if (!mounted) return null;
    const content = (
      <div
        aria-label={label}
        aria-modal={modal || undefined}
        class={cn(
          modal &&
            "mt-18 max-h-[calc(100dvh-72px)] min-[641px]:mx-14 min-[641px]:mt-14 min-[641px]:max-h-[calc(100dvh-56px)]",
          "flex w-full max-w-[640px] flex-col overflow-y-auto rounded-t-extra-large bg-surface-container-low px-6 pb-7 text-on-surface shadow-mm-1",
          exiting
            ? "animate-transition-bottom-out"
            : "animate-transition-bottom",
          className,
        )}
        onClick={modal ? (event) => event.stopPropagation() : undefined}
        onKeydown={modal ? trapTab : undefined}
        ref={panel}
        role={modal ? "dialog" : "region"}
        tabindex={modal ? -1 : undefined}>
        {dragHandle ? (
          // Visual handle only. Place any dismissal action in the content.
          <div aria-hidden="true" class="flex items-center justify-center py-4">
            <span class="flex h-1 w-8 rounded-full bg-on-surface-variant" />
          </div>
        ) : (
          <div class="pt-6" />
        )}
        {children}
      </div>
    );
    if (!modal) return content;
    return (
      <div
        class={cn(
          "fixed inset-0 z-[var(--md-sys-z-modal)] flex items-end justify-center bg-scrim/32",
          exiting ? "animate-scrim-sheet-out" : "animate-scrim-sheet-in",
        )}
        onClick={onClose}>
        {content}
      </div>
    );
  };
});
export {BottomSheet};
