import {shallowRef, type VNodeChild, cloneVNode, isVNode} from "vue";
import {
  defineControl,
  type Slotted,
  overlay,
  useAfterPatch,
  lengths,
} from "../../composables/control";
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
  children?: VNodeChild;
  class?: string;
  /** Menu content (Dropdown.Item / Menu.Item list). */
  menu?: VNodeChild;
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
const DropdownRoot = defineControl<DropdownProps>("Dropdown", () => {
  const readMenuTrigger = useMenuTrigger();
  const wrapper = shallowRef<HTMLDivElement | null>(null);
  const trigger = shallowRef<HTMLDivElement | null>(null);
  const floating = shallowRef<HTMLDivElement | null>(null);
  const wasOpen = shallowRef(false);
  const readDismissable = useDismissable();
  const readPopoverPosition = usePopoverPosition();
  const readOutsideClose = useOutsideClose();
  const restoreFocus = useAfterPatch();
  return ({
    apart,
    children,
    class: className,
    menu,
    menuClassName,
    vibrant,
  }) => {
    const {open, menuId, onKeydown, toggle, close, autoFocus} =
      readMenuTrigger();
    const {exiting, mounted} = readDismissable(open, 150);
    // Portaled + fixed-positioned so the menu escapes any `overflow` ancestor
    // (e.g. a Table body). Anchored to the wrapper (the trigger box) since the
    // inner trigger node is `display: contents` and has no box of its own.
    const pos = readPopoverPosition(wrapper, floating, mounted, {
      gap: apart ? 4 : 0,
      placement: "bottom-start",
    });
    readOutsideClose(wrapper, close, open);

    // The popup ARIA belongs on the focusable trigger control, not the
    // wrapper: clone a single element child to merge the menu-button state.
    const triggerId = isVNode(children)
      ? (children.props?.id ?? `${menuId}-trigger`)
      : undefined;
    const triggerNode = isVNode(children)
      ? cloneVNode(
          children as Slotted<{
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
    restoreFocus(() => {
      if (wasOpen.value && !open) {
        trigger.value?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
      }
      wasOpen.value = open;
    }, [open]);
    return (
      <div
        class={cn("relative flex w-fit cursor-pointer", className)}
        ref={wrapper}>
        <div
          class="contents"
          onClick={toggle}
          onKeydown={onKeydown}
          ref={trigger}>
          {triggerNode}
        </div>
        {mounted && typeof document !== "undefined"
          ? overlay(
              <div
                class="fixed z-[var(--md-sys-z-menu)]"
                ref={floating}
                style={lengths({
                  left: pos.left,
                  top: pos.top,
                })}>
                <Menu
                  aria-labelledby={triggerId}
                  autoFocus={autoFocus}
                  class={menuClassName}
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
  };
});
const Dropdown: typeof DropdownRoot & {Item: typeof MenuItem} = Object.assign(
  DropdownRoot,
  {Item: MenuItem},
);
export {Dropdown};
