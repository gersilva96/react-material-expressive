import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {cn} from "../../utils/helpers";
import {usePopoverPosition} from "../_usePopoverPosition";

export interface TooltipProps {
  /** One or two text buttons in a rich tooltip. */
  action?: ReactNode;
  bottomLeft?: boolean;
  bottomRight?: boolean;
  /** A single focusable trigger. */
  children?: ReactNode;
  className?: string;
  /** Open a persistent rich tooltip on mount. */
  defaultOpen?: boolean;
  /** Rich only. Open on click instead of hover/focus. */
  persistent?: boolean;
  text?: ReactNode;
  title?: ReactNode;
  topLeft?: boolean;
  topRight?: boolean;
  variant?: "plain" | "rich";
}

const SHOW_EVENT = "md-tooltip-open";
const LINGER = 1500;
const LONG_PRESS = 500;

function Tooltip({
  action,
  bottomLeft,
  bottomRight,
  children,
  className,
  defaultOpen,
  persistent,
  text,
  title,
  topLeft,
  topRight,
  variant = "plain",
}: TooltipProps) {
  const rich = variant === "rich";
  const pinned = !!(rich && persistent);
  const tooltipId = useId();
  const titleId = useId();
  const textId = useId();
  const description = rich
    ? [title && titleId, text && textId].filter(Boolean).join(" ")
    : tooltipId;
  const trigger = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [open, setOpen] = useState(!!(pinned && defaultOpen));
  const [dismissed, setDismissed] = useState(false);
  const touch = useRef(false);
  const pos = usePopoverPosition(trigger, popup, open, {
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

  const cancel = () => clearTimeout(timer.current);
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
      trigger.current?.contains(document.activeElement) ||
      popup.current?.contains(document.activeElement)
    )
      return;
    timer.current = setTimeout(hide, LINGER);
  };
  const dismiss = () => {
    if (popup.current?.contains(document.activeElement)) {
      trigger.current
        ?.querySelector<HTMLElement>(
          "button,a[href],input,select,textarea,[tabindex]",
        )
        ?.focus();
    }
    hide();
    setDismissed(true);
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    // Only the visible tooltip listens. Opening another dismisses this one.
    document.dispatchEvent(new Event(SHOW_EVENT));
    function outside(event: Event) {
      if (
        event.target instanceof Node &&
        !trigger.current?.contains(event.target) &&
        !popup.current?.contains(event.target)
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
  if (isValidElement(children)) {
    const el = children as ReactElement<{
      "aria-describedby"?: string;
      "aria-controls"?: string;
      "aria-expanded"?: boolean;
    }>;
    control = cloneElement(el, {
      "aria-describedby": [el.props["aria-describedby"], description]
        .filter(Boolean)
        .join(" "),
      ...(pinned ? {"aria-controls": tooltipId, "aria-expanded": open} : {}),
    });
  }
  return (
    <div
      className="group relative flex w-fit"
      data-dismissed={dismissed ? "" : undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          if (open) {
            event.preventDefault();
            event.stopPropagation();
          }
          dismiss();
        }
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch" && !pinned) show();
      }}
      onPointerLeave={leave}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) leave();
      }}>
      <div
        className="flex"
        ref={trigger}
        onClick={pinned ? () => (open ? hide() : show()) : undefined}
        onFocus={() => {
          if (!pinned && !touch.current) show();
        }}
        onPointerDown={(event) => {
          if (pinned || event.pointerType !== "touch") return;
          touch.current = true;
          cancel();
          timer.current = setTimeout(show, LONG_PRESS);
        }}
        onPointerUp={() => {
          if (touch.current) {
            touch.current = false;
            leave();
          }
        }}
        onPointerCancel={() => {
          touch.current = false;
          leave();
        }}>
        {control}
      </div>
      {/* Keep the unscaled box next to its trigger in DOM order for Tab.
        The inner surface animates independently of the measured box. */}
      <div
        className={cn(
          "group fixed z-[var(--md-sys-z-tooltip)] w-max",
          !open && "pointer-events-none",
        )}
        data-tooltip-open={open ? "" : undefined}
        ref={popup}
        style={{left: pos.left, top: pos.top}}
        onFocus={cancel}
        onPointerEnter={cancel}>
        <div
          id={tooltipId}
          className={cn(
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
              <div className="flex flex-col gap-1">
                {title ? (
                  <span
                    id={titleId}
                    className="text-title-small text-on-surface-variant">
                    {title}
                  </span>
                ) : null}
                {text ? (
                  <span
                    id={textId}
                    className="text-body-medium text-on-surface-variant">
                    {text}
                  </span>
                ) : null}
              </div>
              {open && action ? (
                <div className="-ms-3 flex flex-wrap pt-1" onClick={dismiss}>
                  {action}
                </div>
              ) : null}
            </>
          ) : (
            <span className="block text-body-small text-inverse-on-surface">
              {text}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export {Tooltip};
