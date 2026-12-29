/** Selection by identity. Labels and accessible IDs belong to each adapter. */
export interface Option {
  value: string;
  disabled?: boolean;
}

export function enabledOptionIndex(options: readonly Option[], value?: string) {
  return value === undefined
    ? -1
    : options.findIndex((option) => option.value === value && !option.disabled);
}

/** From no highlight (-1), enter at the first or last enabled item. */
export function moveOption(
  options: readonly Option[],
  current: number,
  direction: 1 | -1,
) {
  const count = options.length;
  let index = current < 0 && direction < 0 ? count : current;
  for (let visited = 0; visited < count; visited++) {
    index = (index + direction + count) % count;
    if (!options[index].disabled) return index;
  }
  return -1;
}

export function initialOption(options: readonly Option[], selected: string) {
  const index = enabledOptionIndex(options, selected);
  return index >= 0 ? index : moveOption(options, -1, 1);
}
