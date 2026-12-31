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
import {
  type PopoverPlacement,
  usePopoverPosition,
} from "../_usePopoverPosition";
import {Menu} from "../menu/Menu";
import {useMenuTrigger} from "../menu/_useMenuTrigger";
import {MenuItem} from "../menu/MenuItem";
export interface OverflowMenuProps {
  bottomLeft?: boolean;
  bottomRight?: boolean;
  /** Trigger content (usually an IconButton). */
  children?: VNodeChild;
  class?: string;
  /** Menu content (OverflowMenu.Item / Menu.Item list). */
  menu?: VNodeChild;
  /** Class for the menu container. */
  menuClassName?: string;
  topLeft?: boolean;
  topRight?: boolean;
  /** Vibrant (tertiary-based) color scheme instead of standard. */
  vibrant?: boolean;
}
const FOCUSABLE =
  'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';

/**
 * Contextual menu anchored to a corner of its trigger, over the shared M3E
 * vertical {@link Menu}. Position via topLeft/topRight/bottomLeft/
 * bottomRight (default bottomRight); compose with OverflowMenu.Item
 * (an alias of Menu.Item), Menu.Label and Menu.Divider.
 */
const OverflowMenuRoot = defineControl<OverflowMenuProps>(
  "OverflowMenu",
  () => {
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
      bottomLeft,
      bottomRight,
      children,
      class: className,
      menu,
      menuClassName,
      topLeft,
      topRight,
      vibrant,
    }) => {
      const {open, menuId, onKeydown, toggle, close, autoFocus} =
        readMenuTrigger();
      // Map the corner props to a preferred placement (default bottom-end).
      const placement: PopoverPlacement = topRight
        ? "top-end"
        : topLeft
          ? "top-start"
          : bottomLeft
            ? "bottom-start"
            : bottomRight
              ? "bottom-end"
              : "bottom-end";
      const {exiting, mounted} = readDismissable(open, 150);
      // Portaled + fixed so the menu escapes any `overflow` ancestor; anchored to
      // the wrapper box (the inner trigger node is `display: contents`).
      const pos = readPopoverPosition(wrapper, floating, mounted, {
        gap: 8,
        placement,
      });
      // Grow away from the trigger: a top placement opens up unless it flipped
      // down (and vice-versa for a bottom placement).
      const up = placement.startsWith("top") !== pos.flippedVertically;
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
                    up={up}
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
  },
);
const OverflowMenu: typeof OverflowMenuRoot & {Item: typeof MenuItem} =
  Object.assign(OverflowMenuRoot, {Item: MenuItem});
export {OverflowMenu};
