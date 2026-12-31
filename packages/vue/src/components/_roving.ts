import {shallowRef} from "vue";
import {
  type ElementProps,
  type NativeRef,
  useAfterPatch,
} from "../composables/control";
// Only controls belonging to this group participate. Nested lists and
// controls inside expanded detail panels keep their own keyboard behavior.
function controls(root: HTMLElement) {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      'button, a[href], [role="option"], input[type="checkbox"], input[type="radio"]',
    ),
  ).filter(
    (node) =>
      node.closest("[data-roving],[data-details]") === root &&
      !root.contains(node.closest('[hidden],[inert],[aria-disabled="true"]')) &&
      !node.matches(":disabled"),
  );
}
function setTabStop(root: HTMLElement, focused?: HTMLElement) {
  const items = controls(root);
  const entry =
    (focused && items.includes(focused) ? focused : undefined) ??
    items.find((item) =>
      item.matches(
        '[aria-selected="true"],[aria-checked="true"],[aria-current="page"]',
      ),
    ) ??
    items[0];
  for (const item of items) item.tabIndex = item === entry ? 0 : -1;
}
type Props<T extends HTMLElement> = Pick<
  ElementProps<"div">,
  "onBlur" | "onFocus" | "onKeydown"
> & {
  ref?: NativeRef<T>;
};

/** One Tab stop for a list or chip set, including composed sibling controls. */
export function useRovingProps<T extends HTMLElement>() {
  const root = shallowRef<T | null>(null);
  const syncTabStop = useAfterPatch();
  return ({onBlur, onFocus, onKeydown}: Props<T>) => {
    syncTabStop(() => {
      if (!root.value) return;
      const active = root.value.ownerDocument.activeElement;
      setTabStop(
        root.value,
        active instanceof HTMLElement ? active : undefined,
      );
    });
    return {
      "data-roving": "",
      ref: root,
      onFocusin(event: FocusEvent) {
        onFocus?.(event);
        setTabStop(
          event.currentTarget as HTMLElement,
          event.target as HTMLElement,
        );
      },
      onFocusout(event: FocusEvent) {
        onBlur?.(event);
        if (
          !(
            event.relatedTarget instanceof Node &&
            (event.currentTarget as HTMLElement).contains(event.relatedTarget)
          )
        )
          setTabStop(event.currentTarget as HTMLElement);
      },
      onKeydown(event: KeyboardEvent) {
        onKeydown?.(event);
        if (
          event.defaultPrevented ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey
        )
          return;
        const target = event.target as HTMLElement;
        const items = controls(event.currentTarget as HTMLElement);
        const index = items.indexOf(target);
        if (index < 0) return;
        const last = items.length - 1;
        let next;
        switch (event.key) {
          case "Home":
            next = 0;
            break;
          case "End":
            next = last;
            break;
          case "ArrowDown":
          case "ArrowRight":
            next = index === last ? 0 : index + 1;
            break;
          case "ArrowUp":
          case "ArrowLeft":
            next = index === 0 ? last : index - 1;
            break;
          case " ":
          case "Enter":
            // Native buttons already activate on Space/Enter, anchors on Enter.
            if (
              target.matches('[role="option"]') ||
              (event.key === " " && target.matches("a")) ||
              (event.key === "Enter" && target.matches("input"))
            ) {
              event.preventDefault();
              target.click();
            }
            return;
          default:
            return;
        }
        event.preventDefault();
        items[next].focus();
        if (items[next].matches('[role="radio"]')) items[next].click();
      },
    };
  };
}
