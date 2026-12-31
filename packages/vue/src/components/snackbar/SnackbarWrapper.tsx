import {type VNodeChild} from "vue";
import {
  defineControl,
  overlay,
  useAfterPatch,
  useDraft,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
export interface SnackbarWrapperProps {
  children?: VNodeChild;
  class?: string;
}

/**
 * Fixed bottom-centered stacking area for snackbars, portaled to
 * `document.body`. The portal is what makes snackbars reliable: a plain
 * `position: fixed` element stays trapped in the stacking context of any
 * positioned, z-indexed ancestor, so app content could paint over it no
 * matter how high its `z-index` is. Rendering into `body` lets it always sit
 * above the page. SSR-safe: renders nothing until mounted on the client.
 */
const SnackbarWrapper = defineControl<SnackbarWrapperProps>(
  "SnackbarWrapper",
  () => {
    const readMounted = useDraft<boolean>();
    const syncAfterRender = useAfterPatch();
    return ({children, class: className}) => {
      const [mounted, setMounted] = readMounted(false);
      syncAfterRender(() => setMounted(true), []);
      if (!mounted) return null;
      return overlay(
        <div class="pointer-events-none fixed inset-x-4 top-auto bottom-0 z-[var(--md-sys-z-snackbar)] flex justify-center">
          <div
            class={cn(
              "pointer-events-auto absolute bottom-4 flex w-full max-w-[600px] flex-col items-center justify-center gap-3",
              className,
            )}>
            {children}
          </div>
        </div>,
        document.body,
      );
    };
  },
);
export {SnackbarWrapper};
