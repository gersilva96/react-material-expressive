import {shallowRef, type VNodeChild, useId} from "vue";
import {
  defineControl,
  overlay,
  useAfterPatch,
  useDraft,
  lengths,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
import {usePopoverPosition} from "../_usePopoverPosition";
import {MenuContext} from "./_context";
import {Menu} from "./Menu";
export interface MenuSubProps {
  /** Submenu content (Menu.Item / Menu.Divider / nested Menu.Sub). */
  children?: VNodeChild;
  class?: string;
  disabled?: boolean;
  label?: VNodeChild;
  /** Optional secondary line announced as a description. */
  supportingText?: VNodeChild;
  leftElement?: VNodeChild;
}

/* Hover-intent delays (open slightly lazy, close lazier so the pointer can
 * travel from the trigger to the submenu without it collapsing). */
const HOVER_OPEN_MS = 120;
const HOVER_CLOSE_MS = 220;
const ChevronRight = defineControl<Record<never, never>>("ChevronRight", () => {
  return () => {
    return (
      <svg
        aria-hidden="true"
        fill="currentColor"
        height={20}
        viewBox="0 0 24 24"
        width={20}>
        <path d="M9.5 7 14.5 12 9.5 17z" />
      </svg>
    );
  };
});

/**
 * Submenu: a trigger item (trailing chevron) that opens a nested {@link
 * Menu} to its side. The submenu renders in a portal so it escapes the
 * parent surface's clip; it opens on hover (intent) or Right/Enter, closes
 * on Left/Escape (focus returns to the trigger) and a leaf activation
 * dismisses the whole chain (inherited closeAll). The trigger keeps the
 * on-surface state layer while open (the M3E active state).
 */
const MenuSub = defineControl<MenuSubProps>("MenuSub", () => {
  useRipple();
  const labelId = useId();
  const detailId = useId();
  const context = MenuContext.read();
  const readShow = useDraft<boolean>();
  const menuId = useId();
  const readKeyboard = useDraft<boolean>();
  const trigger = shallowRef<HTMLButtonElement | null>(null);
  const floating = shallowRef<HTMLDivElement | null>(null);
  const timer = shallowRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const readPopoverPosition = usePopoverPosition();
  const syncMenu = useAfterPatch();
  const syncTimers = useAfterPatch();
  return ({
    children,
    class: className,
    disabled,
    label,
    supportingText,
    leftElement,
  }) => {
    const {vibrant} = context.value;
    const [show, setOpen] = readShow(false);
    const open = show && !disabled;
    const [keyboard, setKeyboard] = readKeyboard(false);
    const pos = readPopoverPosition(trigger, floating, open, {
      placement: "right-start",
    });
    const clear = () => timer.value && clearTimeout(timer.value);
    syncMenu(() => () => clearTimeout(timer.value), []);
    syncTimers(() => {
      if (disabled) {
        clear();
        setOpen(false);
      }
    }, [disabled]);
    const hoverOpen = () => {
      clear();
      timer.value = setTimeout(() => {
        setKeyboard(false);
        setOpen(true);
      }, HOVER_OPEN_MS);
    };
    const hoverClose = () => {
      clear();
      timer.value = setTimeout(() => {
        if (!floating.value?.contains(document.activeElement)) setOpen(false);
      }, HOVER_CLOSE_MS);
    };
    const openByKey = () => {
      clear();
      setKeyboard(true);
      setOpen(true);
    };
    const labelColor = vibrant
      ? "text-on-tertiary-container"
      : "text-on-surface";
    const iconColor = vibrant
      ? "text-on-tertiary-container"
      : "text-on-surface-variant";
    const onKeydown = (event: KeyboardEvent) => {
      if (disabled) return;
      if (
        event.key === "ArrowRight" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        event.stopPropagation();
        openByKey();
      }
    };
    return (
      <>
        <button
          aria-disabled={disabled || undefined}
          aria-labelledby={labelId}
          aria-describedby={supportingText != null ? detailId : undefined}
          aria-controls={open ? menuId : undefined}
          aria-expanded={open}
          aria-haspopup="menu"
          class={cn(
            "state-layer mx-1 my-0.5 flex min-h-11 shrink-0 items-center gap-2 rounded-extra-small px-3 text-left text-label-large first:rounded-t-medium last:rounded-b-medium aria-disabled:cursor-not-allowed aria-disabled:text-on-surface/38",
            open &&
              (vibrant ? "bg-on-tertiary-container/8" : "bg-on-surface/8"),
            labelColor,
            !disabled && "cursor-pointer",
            className,
          )}
          onClick={
            disabled ? undefined : () => (open ? setOpen(false) : openByKey())
          }
          onKeydown={onKeydown}
          onMouseenter={disabled ? undefined : hoverOpen}
          onMouseleave={disabled ? undefined : hoverClose}
          ref={trigger}
          role="menuitem"
          tabindex={-1}
          type="button">
          {leftElement ? (
            <span
              aria-hidden="true"
              class={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center leading-none",
                iconColor,
                disabled && "text-on-surface/38",
              )}>
              {leftElement}
            </span>
          ) : null}
          <span class="flex min-w-0 flex-1 flex-col [overflow-wrap:anywhere]">
            <span id={labelId} data-menu-label>
              {label}
            </span>
            {supportingText != null && (
              <span
                id={detailId}
                class={cn(
                  "text-body-small",
                  iconColor,
                  disabled && "text-on-surface/38",
                )}>
                {supportingText}
              </span>
            )}
          </span>
          <span
            aria-hidden="true"
            class={cn(
              "flex h-5 w-5 shrink-0 items-center justify-center",
              iconColor,
              disabled && "text-on-surface/38",
            )}>
            <ChevronRight />
          </span>
        </button>
        {open && typeof document !== "undefined"
          ? overlay(
              <div
                class="fixed z-[var(--md-sys-z-menu)]"
                onMouseenter={clear}
                onMouseleave={hoverClose}
                ref={floating}
                style={lengths({
                  left: pos.left,
                  top: pos.top,
                })}>
                <Menu
                  autoFocus={keyboard}
                  id={menuId}
                  aria-labelledby={labelId}
                  onClose={() => {
                    setOpen(false);
                    trigger.value?.focus();
                  }}
                  submenu>
                  {children}
                </Menu>
              </div>,
              document.body,
            )
          : null}
      </>
    );
  };
});
export {MenuSub};
