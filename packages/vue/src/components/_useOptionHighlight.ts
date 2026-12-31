import {useDraft} from "../composables/control";
import {
  enabledOptionIndex,
  initialOption,
  moveOption,
  type Option,
} from "@material-expressive/core/options";

// Only the value survives a reorder. Derive the index on every render so
// ARIA, keyboard selection and the painted highlight agree immediately.
export function useOptionHighlight() {
  const readKey = useDraft<string | undefined>();
  return (options: readonly Option[]) => {
    const [key, setKey] = readKey(undefined);
    const highlighted = enabledOptionIndex(options, key);
    // A removed option must not silently regain focus when it reappears.
    if (key !== undefined && highlighted < 0) setKey(undefined);
    const setHighlighted = (index: number) => setKey(options[index]?.value);
    return {
      highlighted,
      setHighlighted,
      highlightInitial: (selected: string) =>
        setHighlighted(initialOption(options, selected)),
      move: (direction: 1 | -1) =>
        setHighlighted(moveOption(options, highlighted, direction)),
      moveToEdge: (edge: "first" | "last") =>
        setHighlighted(moveOption(options, -1, edge === "first" ? 1 : -1)),
    };
  };
}
