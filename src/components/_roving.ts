import {
  type HTMLAttributes,
  type Ref,
  useImperativeHandle,
  useRef,
} from "react";
import {useIsomorphicLayoutEffect} from "../utils/_useIsomorphicLayoutEffect";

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
  HTMLAttributes<T>,
  "onBlur" | "onFocus" | "onKeyDown"
> & {ref?: Ref<T>};

/** One Tab stop for a list or chip set, including composed sibling controls. */
export function useRovingProps<T extends HTMLElement>({
  ref,
  onBlur,
  onFocus,
  onKeyDown,
}: Props<T>) {
  const root = useRef<T>(null);
  useImperativeHandle(ref, () => root.current!, []);
  useIsomorphicLayoutEffect(() => {
    if (!root.current) return;
    const active = root.current.ownerDocument.activeElement;
    setTabStop(
      root.current,
      active instanceof HTMLElement ? active : undefined,
    );
  });

  return {
    "data-roving": "",
    ref: root,
    onFocus(event) {
      onFocus?.(event);
      setTabStop(event.currentTarget, event.target);
    },
    onBlur(event) {
      onBlur?.(event);
      if (
        !(
          event.relatedTarget instanceof Node &&
          event.currentTarget.contains(event.relatedTarget)
        )
      )
        setTabStop(event.currentTarget);
    },
    onKeyDown(event) {
      onKeyDown?.(event);
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      const target = event.target as HTMLElement;
      const items = controls(event.currentTarget);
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
  } satisfies Props<T> & {"data-roving": string};
}
