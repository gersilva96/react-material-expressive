import {useEffect} from "react";

// Overlapping modals may exit in either order. Only the last one unlocks.
let locks = 0;
let previous = "";

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    if (locks++ === 0) {
      previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    return () => {
      if (--locks === 0) document.body.style.overflow = previous;
    };
  }, [active]);
}
