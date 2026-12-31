import {useDraft} from "../../composables/control";
// Native range dragging can continue without :hover, :active or DOM focus.
// Observe the touch lifetime without capturing the pointer or taking over
// the browser's range, scrolling or zoom gestures.
export function useSliderTouch() {
  const readActive = useDraft<"min" | "max" | null>();
  return () => {
    const [active, setActive] = readActive(null);
    function touchProps(handle: "min" | "max" = "min") {
      const release = () =>
        setActive((current) => (current === handle ? null : current));
      return {
        onTouchstart: () => setActive(handle),
        onTouchend: release,
        onTouchcancel: release,
      };
    }
    return {
      active,
      touchProps,
    };
  };
}
