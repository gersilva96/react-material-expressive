import {type ShallowRef} from "vue";
import {useAfterPatch, useDraft} from "../composables/control";
// Internal: positions a floating overlay (menu / popover) next to its anchor
// in a portal with `position: fixed`, so it escapes any ancestor's `overflow`
// clip. Generalizes the submenu placement to every variant the top-level menus
// need: open below/above the trigger (flipping to the other side when there is
// no room) aligned to its start/end edge (shifting horizontally to stay on
// screen), open to the right (the submenu rule), and optional width-matching
// (e.g. a combobox listbox sized to its input). Recomputes on scroll (capture)
// and resize. SSR-safe — no measurement work until it is open on the client.

import {
  placePopover,
  type PopoverPosition,
  type PopoverPositionOptions,
} from "@material-expressive/core/popover";
export type {
  PopoverPlacement,
  PopoverPosition,
  PopoverPositionOptions,
} from "@material-expressive/core/popover";
export function usePopoverPosition() {
  const readPos = useDraft<PopoverPosition>();
  const syncPosition = useAfterPatch();
  return (
    anchor: ShallowRef<HTMLElement | null>,
    floating: ShallowRef<HTMLElement | null>,
    open: boolean,
    options: PopoverPositionOptions = {},
  ): PopoverPosition => {
    const {gap, fitHeight, matchWidth, placement} = options;
    const [pos, setPos] = readPos({
      flippedVertically: false,
      left: 0,
      top: 0,
    });
    syncPosition(() => {
      if (!open) return;
      const compute = () => {
        const a = anchor.value?.getBoundingClientRect();
        if (!a) return;
        const f = floating.value?.getBoundingClientRect();
        setPos(
          placePopover(
            a,
            f && {
              width: f.width,
              height: f.height,
              scrollHeight: fitHeight
                ? floating.value?.scrollHeight
                : undefined,
            },
            {
              width: window.innerWidth,
              height: window.innerHeight,
            },
            {
              gap,
              fitHeight,
              matchWidth,
              placement,
            },
          ),
        );
      };
      compute();
      // Async results or width changes can make the overlay flip after opening.
      const observer =
        typeof ResizeObserver === "undefined"
          ? null
          : new ResizeObserver(compute);
      if (anchor.value) observer?.observe(anchor.value);
      if (floating.value) observer?.observe(floating.value);
      window.addEventListener("scroll", compute, true);
      window.addEventListener("resize", compute);
      return () => {
        observer?.disconnect();
        window.removeEventListener("scroll", compute, true);
        window.removeEventListener("resize", compute);
      };
    }, [anchor, floating, open, gap, fitHeight, matchWidth, placement]);
    return pos;
  };
}
