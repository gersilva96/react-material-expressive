import {useState} from "react";

// Only the value survives a reorder. Derive the index on every render so
// ARIA, keyboard selection and the painted highlight agree immediately.
export function useOptionHighlight(
  options: readonly {value: string; disabled?: boolean}[],
) {
  const [key, setKey] = useState<string | undefined>(undefined);
  const highlighted =
    key === undefined
      ? -1
      : options.findIndex((option) => option.value === key && !option.disabled);
  // A removed option must not silently regain focus when it reappears.
  if (key !== undefined && highlighted < 0) setKey(undefined);
  const setHighlighted = (index: number) => setKey(options[index]?.value);
  return {highlighted, setHighlighted};
}
