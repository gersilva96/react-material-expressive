// A fixed scroll grid keeps native scroll snap stable. Each page describes
// the mask over each tile. Only the masks move while dragging between pages.
export type MaskedLayout = "multi-browse" | "hero" | "centered-hero";
const GAP = 8;

export const carouselMaxWidth = (width: number) => Math.max(120, width);
export const carouselAspectRatio = (ratio = 1) =>
  Math.max(9 / 16, Math.min(16 / 9, ratio));

export interface CarouselTile {
  size: number;
  offset: number;
  crop: number;
}

/** Physical insets and translation for fixed-size media in either direction. */
export function carouselMask(
  {size, offset, crop}: CarouselTile,
  large: number,
  rtl: boolean,
) {
  const start = -crop,
    end = large - size + crop;
  return {
    left: rtl ? end : start,
    right: rtl ? start : end,
    translateX: (rtl ? -1 : 1) * (offset + crop),
  };
}

/** Nested translations for the left clip, right clip and unscaled media.
 * The two clips intersect at the visible tile. Their translations cancel
 * inside the media layer except for the intended pan. */
export function carouselTranslations(
  tile: CarouselTile,
  large: number,
  rtl: boolean,
) {
  const {left, right, translateX} = carouselMask(tile, large, rtl);
  return [translateX + left, -left - right, right] as const;
}

export function carouselGrid(
  layout: MaskedLayout,
  count: number,
  width: number,
  maxWidth: number,
) {
  const small = Math.max(40, Math.min(56, width * 0.12));
  const centered = layout === "centered-hero";
  const medium = layout === "multi-browse" && count >= 3;
  const previews = count < 2 ? 0 : medium || centered ? 2 : 1;
  const available = width - (medium ? 1 : previews) * (small + GAP);
  // A medium preview uses half a large tile. Add large tiles at wide
  // breakpoints, keeping the edge preview inside the viewport.
  const columns = centered
    ? 1
    : Math.max(
        1,
        Math.min(
          count - previews,
          Math.ceil((available + GAP) / (maxWidth + GAP) - (medium ? 0.5 : 0)),
        ),
      );
  const large =
    (available - GAP * (columns - 1 + Number(medium))) /
    (columns + (medium ? 0.5 : 0));
  // Match the distance between full-size tile centers. Previews occupy
  // space at the end of the track, not an extra stretch on every swipe.
  const stride = Math.min(width / columns, large + GAP);
  const trailingSpace = Math.max(0, width - columns * stride);
  const last = count - columns;

  function page(index: number) {
    // Pull the previews to the leading edge as the last items come into view.
    const before = centered
      ? Math.min(index, 1)
      : Math.max(0, previews - (last - index));
    const first = index - before;
    const widths = Array<number>(columns).fill(large);
    if (medium) {
      if (before === 2) widths.unshift(large / 2);
      else widths.push(large / 2);
    }
    if (before > 0) widths.unshift(small);
    if (previews > 0 && (centered ? index < last : before === 0))
      widths.push(small);
    let x = centered && index === 0 && count > 1 ? small + GAP : 0;
    const tiles = widths.map((size) => {
      const tile = {x, size};
      x += size + GAP;
      return tile;
    });
    return (i: number) =>
      tiles[i - first] ?? {x: i < first ? -GAP : width + GAP, size: 0};
  }

  // The media center follows the mask center. The two edges move at
  // different speeds while the media itself stays at its original scale.
  const crop = (size: number) => (size - large) / 2;

  function frame(scroll: number) {
    const progress = Math.max(0, Math.min(last, Math.abs(scroll) / stride));
    const from = Math.floor(progress);
    const fraction = progress - from;
    const a = page(from);
    const b = page(Math.min(last, from + 1));
    return (i: number) => {
      const start = a(i),
        end = b(i);
      const size = start.size + (end.size - start.size) * fraction;
      const x = start.x + (end.x - start.x) * fraction;
      return {
        size,
        // Offset relative to the fixed slot. Keep the media at its large
        // width, shifting its crop as it enters and leaves the viewport.
        offset: x + (progress - i) * stride,
        crop: crop(size),
      };
    };
  }
  function stops(i: number) {
    // Include one hidden stop beyond either edge, then hold the mask
    // closed. Avoid a keyframe for every page of a long collection.
    const first = Math.max(0, i - columns - previews);
    const end = Math.min(last, i + previews + 1);
    const points = [];
    for (let index = first; index <= end; index++) {
      const tile = page(index)(i);
      points.push({
        progress: last ? index / last : 0,
        size: tile.size,
        offset: tile.x + (index - i) * stride,
        crop: crop(tile.size),
      });
    }
    if (first > 0) points.unshift({...points[0], progress: 0});
    if (end < last) points.push({...points[points.length - 1], progress: 1});
    return points;
  }
  return {frame, large, stride, trailingSpace, stops, distance: last * stride};
}
