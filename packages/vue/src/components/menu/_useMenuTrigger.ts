import {useId} from "vue";
import {useDraft} from "../../composables/control";
// Shared by all adapters that position a Menu next to a trigger.
export function useMenuTrigger() {
  const menuId = useId();
  const readFocus = useDraft<false | "first" | "last">();
  return () => {
    const [focus, setFocus] = readFocus(false);
    function onKeydown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        event.stopPropagation();
        setFocus(event.key === "ArrowUp" ? "last" : "first");
      }
    }
    return {
      menuId,
      open: !!focus,
      autoFocus: focus === "last" ? ("last" as const) : true,
      close: () => setFocus(false),
      toggle: () => setFocus((current) => (current ? false : "first")),
      onKeydown,
    };
  };
}
