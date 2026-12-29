// md.comp.slider.{xsmall…xlarge}. Logical dimensions keep the same geometry
// for horizontal LTR, horizontal RTL and bottom-to-top vertical sliders.
export type SliderSize = "xs" | "s" | "m" | "l" | "xl";

export const SLIDER_SIZES = {
  xs: {track: 16, handle: 44, corner: "small", icon: ""},
  s: {track: 24, handle: 44, corner: "small", icon: ""},
  m: {track: 40, handle: 52, corner: "medium", icon: "size-6"},
  l: {track: 56, handle: 68, corner: "large", icon: "size-6"},
  xl: {track: 96, handle: 108, corner: "extra-large", icon: "size-8"},
} as const;
