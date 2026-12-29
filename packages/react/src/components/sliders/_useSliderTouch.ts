import {useState} from "react";

// Native range dragging can continue without :hover, :active or DOM focus.
// Observe the touch lifetime without capturing the pointer or taking over
// the browser's range, scrolling or zoom gestures.
export function useSliderTouch() {
  const [active, setActive] = useState<"min" | "max" | null>(null);

  function touchProps(handle: "min" | "max" = "min") {
    const release = () =>
      setActive((current) => (current === handle ? null : current));
    return {
      onTouchStart: () => setActive(handle),
      onTouchEnd: release,
      onTouchCancel: release,
    };
  }
  return {active, touchProps};
}
