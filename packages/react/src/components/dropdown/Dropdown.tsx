import {
  cloneElement,
  isValidElement,
  type ReactElement,
  ReactNode,
  useEffect,
  useRef,
} from "react";
import {createPortal} from "react-dom";
import {cn} from "../../utils/helpers";
import {useDismissable} from "../_useDismissable";
import {useOutsideClose} from "../_useOutsideClose";
import {usePopoverPosition} from "../_usePopoverPosition";
import {Menu} from "../menu/Menu";
import {useMenuTrigger} from "../menu/_useMenuTrigger";
import {MenuItem} from "../menu/MenuItem";

export interface DropdownProps {
  /** Detach the menu from the trigger with a 4dp gap. */
  apart?: boolean;
  /** Trigger content. */
  children: ReactNode;
  className?: string;
  /** Menu content (Dropdown.Item / Menu.Item list). */
  menu?: ReactNode;
  /** Class for the menu container. */
  menuClassName?: string;
  /** Vibrant (tertiary-based) color scheme instead of standard. */
  vibrant?: boolean;
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';

/**
 * Trigger + anchor for the shared M3E vertical {@link Menu}: toggles the
 * menu below the trigger and closes on outside click, item activation or
 * Escape (ephemeral UI state). Compose the menu with Dropdown.Item
 * (an alias of Menu.Item) — or Menu.Label / Menu.Divider for groups.
 */
function Dropdown({
  apart,
  children,
  className,
  menu,
  menuClassName,
  vibrant,
}: DropdownProps) {
  const {open, menuId, onKeyDown, toggle, close, autoFocus} = useMenuTrigger();
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLDivElement>(null);
  const floating = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  const {exiting, mounted} = useDismissable(open, 150);
  // Portaled + fixed-positioned so the menu escapes any `overflow` ancestor
  // (e.g. a Table body). Anchored to the wrapper (the trigger box) since the
  // inner trigger node is `display: contents` and has no box of its own.
  const pos = usePopoverPosition(wrapper, floating, mounted, {
    gap: apart ? 4 : 0,
    placement: "bottom-start",
  });

  useOutsideClose(wrapper, close, open);

  // The popup ARIA belongs on the focusable trigger control, not the
  // wrapper: clone a single element child to merge the menu-button state.
  const triggerId = isValidElement<{id?: string}>(children)
    ? (children.props.id ?? `${menuId}-trigger`)
    : undefined;
  const triggerNode = isValidElement(children)
    ? cloneElement(
        children as ReactElement<{
          id?: string;
          "aria-controls"?: string;
          "aria-expanded"?: boolean;
          "aria-haspopup"?: "menu";
        }>,
        {
          id: triggerId,
          "aria-controls": open ? menuId : undefined,
          "aria-expanded": open,
          "aria-haspopup": "menu",
        },
      )
    : children;

  // Return focus to the trigger when the menu closes (WAI-ARIA / mw).
  useEffect(() => {
    if (wasOpen.current && !open) {
      trigger.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    }
    wasOpen.current = open;
  }, [open]);

  return (
    <div
      className={cn("relative flex w-fit cursor-pointer", className)}
      ref={wrapper}>
      <div
        className="contents"
        onClick={toggle}
        onKeyDown={onKeyDown}
        ref={trigger}>
        {triggerNode}
      </div>
      {mounted && typeof document !== "undefined"
        ? createPortal(
            <div
              className="fixed z-[var(--md-sys-z-menu)]"
              ref={floating}
              style={{left: pos.left, top: pos.top}}>
              <Menu
                aria-labelledby={triggerId}
                autoFocus={autoFocus}
                className={menuClassName}
                exiting={exiting}
                id={menuId}
                onClose={close}
                up={pos.flippedVertically}
                vibrant={vibrant}>
                {menu}
              </Menu>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

Dropdown.Item = MenuItem;

export {Dropdown};
