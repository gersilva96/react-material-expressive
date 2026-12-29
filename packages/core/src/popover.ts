export type PopoverPlacement =
  | "bottom-start"
  | "bottom-end"
  | "top-start"
  | "top-end"
  | "right-start";

export interface PopoverPositionOptions {
  /** Gap between the anchor and the floating element, in px. Default 0. */
  gap?: number;
  /** Match the floating element's width to the anchor's (e.g. a combobox). */
  matchWidth?: boolean;
  /** Constrain a scrollable top/bottom overlay to the available space. */
  fitHeight?: boolean;
  /** Preferred side + cross-axis alignment. Default "bottom-start". */
  placement?: PopoverPlacement;
}

export interface PopoverPosition {
  /** True when the preferred top/bottom side flipped to the opposite one. The
   *  consumer derives the Menu `up` flag from this so the entrance always
   *  grows away from the trigger. Always false for the "right-*" placement. */
  flippedVertically: boolean;
  maxHeight?: number;
  left: number;
  top: number;
  /** Set only when `matchWidth` — apply as the floating element's width. */
  width?: number;
}

/** Viewport margin kept around the floating element. */
const MARGIN = 8;
/** Width assumed before the floating element has measured (matches Menu min). */
const FALLBACK_WIDTH = 224;

interface Anchor {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
}
interface Size {
  width: number;
  height: number;
}

/** All dimensions are in viewport pixels. Use natural content height when
 * an already constrained overlay is measured again. */
export function placePopover(
  a: Anchor,
  f: (Size & {scrollHeight?: number}) | undefined,
  viewport: Size,
  {
    gap = 0,
    fitHeight = false,
    matchWidth = false,
    placement = "bottom-start",
  }: PopoverPositionOptions = {},
): PopoverPosition {
  const width = matchWidth ? a.width : f?.width || FALLBACK_WIDTH;
  const height = f?.height || 0;
  const vw = viewport.width;
  const vh = viewport.height;

  const [side, align] = placement.split("-");

  let left: number;
  let top: number;
  let flippedVertically = false;
  let maxHeight: number | undefined;

  if (side === "right") {
    // Submenu rule: right of the anchor, flip to its left edge on overflow,
    // align tops, shift up to keep the bottom on screen.
    left = a.right + gap;
    if (left + width > vw - MARGIN) {
      const flipped = a.left - width - gap;
      left =
        flipped >= MARGIN ? flipped : Math.max(MARGIN, vw - MARGIN - width);
    }
    top = a.top;
    if (top + height > vh - MARGIN) {
      top = Math.max(MARGIN, vh - MARGIN - height);
    }
  } else {
    // Cross-axis: align to the trigger's start (left) or end (right) edge,
    // then shift horizontally to stay on screen.
    left = align === "end" ? a.right - width : a.left;
    if (left + width > vw - MARGIN) left = vw - MARGIN - width;
    if (left < MARGIN) left = MARGIN;

    // Main-axis: place below (bottom) / above (top), flipping to the other
    // side only when the preferred one lacks room and the opposite has more.
    const roomBelow = Math.max(0, vh - MARGIN - a.bottom - gap);
    const roomAbove = Math.max(0, a.top - MARGIN - gap);
    // Use the content height so a list constrained on one side does
    // not oscillate between sides as ResizeObserver reports its size.
    const desired = fitHeight ? Math.max(height, f?.scrollHeight ?? 0) : height;
    const preferBelow = side === "bottom";
    flippedVertically = preferBelow
      ? desired > roomBelow && roomAbove > roomBelow
      : desired > roomAbove && roomBelow > roomAbove;
    const below = preferBelow !== flippedVertically;
    if (fitHeight) maxHeight = below ? roomBelow : roomAbove;
    top = below
      ? a.bottom + gap
      : Math.max(MARGIN, a.top - Math.min(height, maxHeight ?? height) - gap);
  }

  return {
    flippedVertically,
    left,
    maxHeight,
    top,
    width: matchWidth ? a.width : undefined,
  };
}
