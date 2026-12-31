import {type VNodeChild} from "vue";
import {defineControl, lengths} from "../composables/control";
import {cn} from "../utils/helpers";
export interface ContainerProps {
  children?: VNodeChild;
  class?: string;
  /** Padding class override (default p-6). */
  padding?: string;
}

/**
 * Dotted showcase panel (token-based dot grid) for presenting components
 * over a neutral, theme-aware background.
 */
const Container = defineControl<ContainerProps>("Container", () => {
  return ({children, class: className, padding}) => {
    return (
      <div
        class={cn(
          "mx-6 my-6 flex gap-2 overflow-x-auto rounded-large",
          padding ?? "p-6",
          className,
        )}
        style={lengths({
          backgroundImage:
            "radial-gradient(var(--md-sys-color-outline-variant) 0.5px, transparent 0.5px)",
          backgroundPosition: "10px 10px",
          backgroundSize: "20px 20px",
        })}>
        {children}
      </div>
    );
  };
});
export {Container};
