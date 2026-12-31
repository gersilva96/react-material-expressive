import {useAfterPatch, useDraft} from "../composables/control";
// Internal: exit-animation lifecycle for overlays (Dialog, sheets, modal
// drawer, Snackbar). Not exported from the public barrel.

/**
 * Keeps an overlay mounted while its exit animation plays. `exiting` is
 * true between close and unmount — apply the *-out animation then.
 * `duration` must match the exit animation length.
 */
export function useDismissable() {
  const readMounted = useDraft<boolean>();
  const syncVisibility = useAfterPatch();
  return (
    open: boolean,
    duration = 200,
  ): {
    exiting: boolean;
    mounted: boolean;
  } => {
    const [mounted, setMounted] = readMounted(open);
    const exiting = mounted && !open;
    syncVisibility(() => {
      if (open) {
        setMounted(true);
        return;
      }
      const timer = setTimeout(() => setMounted(false), duration);
      return () => clearTimeout(timer);
    }, [duration, open]);
    return {
      exiting,
      mounted,
    };
  };
}
