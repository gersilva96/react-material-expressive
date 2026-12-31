import {type VNodeChild} from "vue";
import {defineControl, type ElementProps} from "../../composables/control";
import Icon from "../../elements/common/Icon.vue";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
export type FABSize = "fab" | "fabMedium" | "fabLarge";
/** M3E color styles: primary/secondary/tertiary = the *-container sets
 * (primary-container is the spec default). */
export type FABVariant = "primary" | "secondary" | "tertiary";
const SOLID: Record<FABVariant, string> = {
  primary: "bg-primary text-on-primary",
  secondary: "bg-secondary text-on-secondary",
  tertiary: "bg-tertiary text-on-tertiary",
};

/** Shared by FAB and ExtendedFAB. Container classes live in styles.css. */
export function fabColor(variant: FABVariant, solid: boolean) {
  return solid
    ? cn(
        SOLID[variant],
        "disabled:bg-on-surface/12 disabled:text-on-surface/38",
      )
    : variant;
}
const FAB_ICON_SIZE: Record<FABSize, number> = {
  fab: 24,
  fabMedium: 28,
  fabLarge: 36,
};
export interface FABProps extends ElementProps<"button"> {
  /** Icon node. 24px box (28 for fabMedium, 36 for fabLarge). */
  icon?: VNodeChild;
  /** Container: 56 (fab) / 80 (fabMedium, default — "most recommended"
   * per the spec) / 96 (fabLarge). */
  size?: FABSize;
  /** Use the solid color and matching on-color instead of the container pair. */
  solid?: boolean;
  variant?: FABVariant;
}

/**
 * M3 Expressive floating action button. Sizes 56/80/96 (default medium 80,
 * "most recommended"; the small 40 FAB and the surface color style are no
 * longer recommended in M3 Expressive) with shapes large/large-increased/
 * extra-large, elevation level 3 (level 4 on hover). Icon-only — pass an
 * accessible name (aria-label).
 */
const FAB = defineControl<FABProps>("FAB", () => {
  useRipple();
  return ({
    children,
    class: className,
    icon,
    size = "fabMedium",
    solid = false,
    type = "button",
    variant = "primary",
    ...props
  }) => {
    return (
      <button
        class={cn(
          "fab",
          size !== "fab" && size,
          fabColor(variant, solid),
          className,
        )}
        type={type}
        {...props}>
        <Icon icon={icon ?? children} size={FAB_ICON_SIZE[size]} />
      </button>
    );
  };
});
export {FAB};
