import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export interface DividerProps extends ElementProps<"hr"> {
  /**
   * Inset the rule 16dp (M3 inset dividers, m3.material.io specs).
   * `"start"` indents the leading edge only — the list divider, left
   * 16 / right 0; `"middle"` both edges (middle-inset, 16/16); `"end"`
   * the trailing edge only. Omit for a full-width rule.
   */
  vertical?: boolean;
  inset?: "start" | "middle" | "end";
}

// Logical margins (RTL-aware) shrink the rule from each edge; w-auto lets
// the block <hr> fill the remaining width.
const INSET = {
  start: "ms-4 w-auto",
  middle: "mx-4 w-auto",
  end: "me-4 w-auto",
} as const;

/** M3 divider: 1px rule in outline-variant (never `outline`). */
const Divider = defineControl<DividerProps>("Divider", () => {
  return ({class: className, inset, vertical, ...props}) => {
    return (
      <hr
        aria-orientation={vertical ? "vertical" : undefined}
        class={cn(
          "border-0 bg-outline-variant",
          vertical ? "mx-4 h-auto w-px self-stretch" : "my-4 h-px w-full",
          vertical
            ? inset === "start"
              ? "mt-4"
              : inset === "end"
                ? "mb-4"
                : inset && "my-4"
            : inset && INSET[inset],
          className,
        )}
        {...props}
      />
    );
  };
});
export {Divider};
