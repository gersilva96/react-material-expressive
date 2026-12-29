import {KeyboardEvent as ReactKeyboardEvent, RefObject, useEffect} from "react";

// Only the top surface owns Escape, Tab and focus restoration. If a lower
// surface unmounts first, pass its return target to the next surface.
const stack: {panel: HTMLElement; restoreTo: HTMLElement | null}[] = [];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal focus management for div-based panels — what the native
 * `<dialog>.showModal()` gives you, replicated for a plain element: on open,
 * move focus to an `[autofocus]` child if present (otherwise the panel
 * itself); restore focus to the previously focused element on close; and trap
 * Tab / Shift+Tab inside the panel with wrap. Returns the keydown handler to
 * attach to the panel's `onKeyDown`.
 *
 * The panel must carry `tabIndex={-1}` so it can receive focus.
 */
export function useFocusTrap<T extends HTMLElement>(
  panel: RefObject<T | null>,
  active: boolean,
  initialFocus = "[autofocus]",
  onEscape?: () => void,
  // Some dismissal actions return to a non-editable part of the trigger.
  returnTarget?: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const node = panel.current;
    if (!active || !node) return;
    const entry = {
      panel: node,
      restoreTo: document.activeElement as HTMLElement | null,
    };
    stack.push(entry);
    (node.querySelector<HTMLElement>(initialFocus) ?? node).focus();
    return () => {
      const index = stack.indexOf(entry);
      const next = stack[index + 1];
      stack.splice(index, 1);
      if (!next)
        (returnTarget?.current ?? entry.restoreTo)?.focus({
          preventScroll: true,
        });
      else if (node.contains(next.restoreTo)) next.restoreTo = entry.restoreTo;
    };
  }, [active, initialFocus, panel, returnTarget]);

  useEffect(() => {
    if (!active || !onEscape) return;
    const handler = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        stack.at(-1)?.panel === panel.current
      ) {
        event.preventDefault();
        onEscape();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [active, onEscape, panel]);

  return (event: ReactKeyboardEvent) => {
    if (
      !active ||
      stack.at(-1)?.panel !== panel.current ||
      event.defaultPrevented ||
      event.key !== "Tab" ||
      !panel.current
    )
      return;
    const focusables = Array.from(
      panel.current.querySelectorAll<HTMLElement>(FOCUSABLE),
    ).filter(
      (element) =>
        element.tabIndex >= 0 &&
        !element.matches(":disabled, input[type=hidden]") &&
        !element.closest("[hidden],[inert]"),
    );
    if (!focusables.length) {
      event.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const activeEl = document.activeElement;
    if (event.shiftKey && (activeEl === first || activeEl === panel.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && activeEl === last) {
      event.preventDefault();
      first.focus();
    }
  };
}
