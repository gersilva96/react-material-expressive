import {ReactNode, useRef} from "react";
import {cn} from "../../utils/helpers";
import {useDismissable} from "../_useDismissable";
import {useScrollLock} from "../_useScrollLock";
import {useFocusTrap} from "../_useFocusTrap";

export interface BottomSheetProps {
  children?: ReactNode;
  className?: string;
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
function BottomSheet({
  children,
  className,
  dragHandle = true,
  isVisible = false,
  variant = "modal",
  label,
  onClose,
}: BottomSheetProps) {
  const modal = variant === "modal";
  const {exiting, mounted} = useDismissable(isVisible, 200);
  const panel = useRef<HTMLDivElement>(null);
  const trapTab = useFocusTrap(
    panel,
    modal && mounted,
    undefined,
    isVisible ? onClose : undefined,
  );

  useScrollLock(modal && mounted);

  if (!mounted) return null;

  const content = (
    <div
      aria-label={label}
      aria-modal={modal || undefined}
      className={cn(
        modal &&
          "mt-18 max-h-[calc(100dvh-72px)] min-[641px]:mx-14 min-[641px]:mt-14 min-[641px]:max-h-[calc(100dvh-56px)]",
        "flex w-full max-w-[640px] flex-col overflow-y-auto rounded-t-extra-large bg-surface-container-low px-6 pb-7 text-on-surface shadow-mm-1",
        exiting ? "animate-transition-bottom-out" : "animate-transition-bottom",
        className,
      )}
      onClick={modal ? (event) => event.stopPropagation() : undefined}
      onKeyDown={modal ? trapTab : undefined}
      ref={panel}
      role={modal ? "dialog" : "region"}
      tabIndex={modal ? -1 : undefined}>
      {dragHandle ? (
        // Visual handle only. Place any dismissal action in the content.
        <div aria-hidden className="flex items-center justify-center py-4">
          <span className="flex h-1 w-8 rounded-full bg-on-surface-variant" />
        </div>
      ) : (
        <div className="pt-6" />
      )}
      {children}
    </div>
  );
  if (!modal) return content;

  return (
    <div
      className={cn(
        "fixed inset-0 z-[var(--md-sys-z-modal)] flex items-end justify-center bg-scrim/32",
        exiting ? "animate-scrim-sheet-out" : "animate-scrim-sheet-in",
      )}
      onClick={onClose}>
      {content}
    </div>
  );
}

export {BottomSheet};
