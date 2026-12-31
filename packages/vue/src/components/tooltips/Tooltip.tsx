import {shallowRef, type VNodeChild, useId, cloneVNode, isVNode} from "vue";
import {
  defineControl,
  type Slotted,
  useAfterPatch,
  useDraft,
  lengths,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {usePopoverPosition} from "../_usePopoverPosition";
export interface TooltipProps {
  /** One or two text buttons in a rich tooltip. */
  action?: VNodeChild;
  bottomLeft?: boolean;
  bottomRight?: boolean;
  /** A single focusable trigger. */
  children?: VNodeChild;
  class?: string;
  /** Open a persistent rich tooltip on mount. */
  defaultOpen?: boolean;
  /** Rich only. Open on click instead of hover/focus. */
  persistent?: boolean;
  text?: VNodeChild;
  title?: VNodeChild;
  topLeft?: boolean;
  topRight?: boolean;
  variant?: "plain" | "rich";
}
const SHOW_EVENT = "md-tooltip-open";
const LINGER = 1500;
const LONG_PRESS = 500;
const Tooltip = defineControl<TooltipProps>("Tooltip", () => {
  const tooltipId = useId();
  const titleId = useId();
  const textId = useId();
  const trigger = shallowRef<HTMLDivElement | null>(null);
  const popup = shallowRef<HTMLDivElement | null>(null);
  const timer = shallowRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const readOpen = useDraft<boolean>();
  const readDismissed = useDraft<boolean>();
  const touch = shallowRef(false);
  const readPopoverPosition = usePopoverPosition();
  const syncVisibility = useAfterPatch();
  const syncListeners = useAfterPatch();
  return ({
    action,
    bottomLeft,
    bottomRight,
    children,
    class: className,
    defaultOpen,
    persistent,
    text,
    title,
    topLeft,
    topRight,
    variant = "plain",
  }) => {
    const rich = variant === "rich";
    const pinned = !!(rich && persistent);
    const description = rich
      ? [title && titleId, text && textId].filter(Boolean).join(" ")
      : tooltipId;
    const [open, setOpen] = readOpen(!!(pinned && defaultOpen));
    const [dismissed, setDismissed] = readDismissed(false);
    const pos = readPopoverPosition(trigger, popup, open, {
      gap: 4,
      placement: topRight
        ? "top-end"
        : topLeft
          ? "top-start"
          : bottomRight
            ? "bottom-end"
            : bottomLeft || rich
              ? "bottom-start"
              : "top-start",
    });
    const cancel = () => clearTimeout(timer.value);
    const show = () => {
      cancel();
      setDismissed(false);
      setOpen(true);
    };
    const hide = () => {
      cancel();
      setOpen(false);
    };
    const leave = () => {
      cancel();
      if (
        pinned ||
        trigger.value?.contains(document.activeElement) ||
        popup.value?.contains(document.activeElement)
      )
        return;
      timer.value = setTimeout(hide, LINGER);
    };
    const dismiss = () => {
      if (popup.value?.contains(document.activeElement)) {
        trigger.value
          ?.querySelector<HTMLElement>(
            "button,a[href],input,select,textarea,[tabindex]",
          )
          ?.focus();
      }
      hide();
      setDismissed(true);
    };
    syncVisibility(() => () => clearTimeout(timer.value), []);
    syncListeners(() => {
      if (!open) return;
      // Only the visible tooltip listens. Opening another dismisses this one.
      document.dispatchEvent(new Event(SHOW_EVENT));
      function outside(event: Event) {
        if (
          event.target instanceof Node &&
          !trigger.value?.contains(event.target) &&
          !popup.value?.contains(event.target)
        )
          hide();
      }
      function escape(event: KeyboardEvent) {
        if (event.key === "Escape" && !event.defaultPrevented) dismiss();
      }
      document.addEventListener(SHOW_EVENT, hide);
      document.addEventListener("pointerdown", outside);
      if (pinned) document.addEventListener("focusin", outside);
      document.addEventListener("keydown", escape);
      return () => {
        document.removeEventListener(SHOW_EVENT, hide);
        document.removeEventListener("pointerdown", outside);
        document.removeEventListener("focusin", outside);
        document.removeEventListener("keydown", escape);
      };
    }, [open, pinned]);

    // Describe the trigger with the message only, excluding rich action labels.
    let control = children;
    if (isVNode(children)) {
      const el = children as Slotted<{
        "aria-describedby"?: string;
        "aria-controls"?: string;
        "aria-expanded"?: boolean;
      }>;
      control = cloneVNode(el, {
        "aria-describedby": [el.props?.["aria-describedby"], description]
          .filter(Boolean)
          .join(" "),
        ...(pinned
          ? {
              "aria-controls": tooltipId,
              "aria-expanded": open,
            }
          : {}),
      });
    }
    return (
      <div
        class="group relative flex w-fit"
        data-dismissed={dismissed ? "" : undefined}
        onKeydown={(event) => {
          if (event.key === "Escape") {
            if (open) {
              event.preventDefault();
              event.stopPropagation();
            }
            dismiss();
          }
        }}
        onPointerenter={(e) => {
          if (e.pointerType !== "touch" && !pinned) show();
        }}
        onPointerleave={leave}
        onFocusout={(event) => {
          if (
            !(event.currentTarget as HTMLElement).contains(
              event.relatedTarget as Node | null,
            )
          )
            leave();
        }}>
        <div
          class="flex"
          ref={trigger}
          onClick={pinned ? () => (open ? hide() : show()) : undefined}
          onFocusin={() => {
            if (!pinned && !touch.value) show();
          }}
          onPointerdown={(event) => {
            if (pinned || event.pointerType !== "touch") return;
            touch.value = true;
            cancel();
            timer.value = setTimeout(show, LONG_PRESS);
          }}
          onPointerup={() => {
            if (touch.value) {
              touch.value = false;
              leave();
            }
          }}
          onPointercancel={() => {
            touch.value = false;
            leave();
          }}>
          {control}
        </div>
        {/* Keep the unscaled box next to its trigger in DOM order for Tab.
        The inner surface animates independently of the measured box. */}
        <div
          class={cn(
            "group fixed z-[var(--md-sys-z-tooltip)] w-max",
            !open && "pointer-events-none",
          )}
          data-tooltip-open={open ? "" : undefined}
          ref={popup}
          style={lengths({
            left: pos.left,
            top: pos.top,
          })}
          onFocusin={cancel}
          onPointerenter={cancel}>
          <div
            id={tooltipId}
            class={cn(
              "tooltip",
              rich
                ? "max-w-[min(320px,calc(100vw-16px))] rounded-medium bg-surface-container px-4 pt-3 pb-2 shadow-mm-2"
                : "max-w-[min(200px,calc(100vw-16px))] rounded-extra-small bg-inverse-surface px-2 py-1",
              className,
            )}
            inert={!open}
            role={rich && action ? "group" : "tooltip"}
            aria-labelledby={rich && action ? description : undefined}>
            {rich ? (
              <>
                <div class="flex flex-col gap-1">
                  {title ? (
                    <span
                      id={titleId}
                      class="text-title-small text-on-surface-variant">
                      {title}
                    </span>
                  ) : null}
                  {text ? (
                    <span
                      id={textId}
                      class="text-body-medium text-on-surface-variant">
                      {text}
                    </span>
                  ) : null}
                </div>
                {open && action ? (
                  <div class="-ms-3 flex flex-wrap pt-1" onClick={dismiss}>
                    {action}
                  </div>
                ) : null}
              </>
            ) : (
              <span class="block text-body-small text-inverse-on-surface">
                {text}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };
});
export {Tooltip};
