import {type ShallowRef} from "vue";
import {useAfterPatch} from "../composables/control";
// Only the top surface owns Escape, Tab and focus restoration. If a lower
// surface unmounts first, pass its return target to the next surface.
interface Surface {
  panel: HTMLElement;
  restoreTo: HTMLElement | null;
}
const stacks = new WeakMap<Document, Surface[]>();
function forDocument(doc: Document) {
  let stack = stacks.get(doc);
  if (!stack) {
    stack = [];
    stacks.set(doc, stack);
  }
  return stack;
}
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal focus management for div-based panels — what the native
 * `<dialog>.showModal()` gives you, replicated for a plain element: on open,
 * move focus to an `[autofocus]` child if present (otherwise the panel
 * itself); restore focus to the previously focused element on close; and trap
 * Tab / Shift+Tab inside the panel with wrap. Returns the keydown handler to
 * attach to the panel's `onKeydown`.
 *
 * The panel must carry `tabindex={-1}` so it can receive focus.
 */
export function useFocusTrap<T extends HTMLElement>() {
  const syncFocus = useAfterPatch();
  const syncEscape = useAfterPatch();
  return (
    panel: ShallowRef<T | null>,
    active: boolean,
    initialFocus = "[autofocus]",
    onEscape?: () => void,
    returnTarget?: ShallowRef<HTMLElement | null>,
  ) => {
    syncFocus(() => {
      const node = panel.value;
      if (!active || !node) return;
      const stack = forDocument(node.ownerDocument);
      const entry = {
        panel: node,
        restoreTo: node.ownerDocument.activeElement as HTMLElement | null,
      };
      // Children mount before their parents in Vue. Insert a late parent
      // below its existing descendants and keep focus on the top panel.
      const child = stack.findIndex((surface) => node.contains(surface.panel));
      if (child < 0) {
        stack.push(entry);
        (node.querySelector<HTMLElement>(initialFocus) ?? node).focus();
      } else {
        entry.restoreTo = stack[child].restoreTo;
        stack[child].restoreTo = node;
        stack.splice(child, 0, entry);
      }
      return () => {
        const index = stack.indexOf(entry);
        const next = stack[index + 1];
        stack.splice(index, 1);
        if (!next)
          (returnTarget?.value ?? entry.restoreTo)?.focus({
            preventScroll: true,
          });
        else if (node.contains(next.restoreTo))
          next.restoreTo = entry.restoreTo;
      };
    }, [active, initialFocus, panel, returnTarget]);
    syncEscape(() => {
      if (!active || !onEscape || !panel.value) return;
      const doc = panel.value.ownerDocument;
      const stack = forDocument(doc);
      const handler = (event: KeyboardEvent) => {
        if (
          event.key === "Escape" &&
          !event.defaultPrevented &&
          stack.at(-1)?.panel === panel.value
        ) {
          event.preventDefault();
          onEscape();
        }
      };
      doc.addEventListener("keydown", handler);
      return () => doc.removeEventListener("keydown", handler);
    }, [active, onEscape, panel]);
    return (event: KeyboardEvent) => {
      if (!panel.value) return;
      const doc = panel.value.ownerDocument;
      const stack = forDocument(doc);
      if (
        !active ||
        stack.at(-1)?.panel !== panel.value ||
        event.defaultPrevented ||
        event.key !== "Tab"
      )
        return;
      const focusables = Array.from(
        panel.value.querySelectorAll<HTMLElement>(FOCUSABLE),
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
      const activeEl = doc.activeElement;
      if (event.shiftKey && (activeEl === first || activeEl === panel.value)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeEl === last) {
        event.preventDefault();
        first.focus();
      }
    };
  };
}
