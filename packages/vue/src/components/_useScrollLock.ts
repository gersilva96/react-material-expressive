import {useAfterPatch} from "../composables/control";
// Overlapping modals may exit in either order. Only the last one unlocks.
let locks = 0;
let previous = "";
export function useScrollLock() {
  const syncLock = useAfterPatch();
  return (active: boolean) => {
    syncLock(() => {
      if (!active) return;
      if (locks++ === 0) {
        previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
      }
      return () => {
        if (--locks === 0) document.body.style.overflow = previous;
      };
    }, [active]);
  };
}
