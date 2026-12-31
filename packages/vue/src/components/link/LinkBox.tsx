import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {isActivePath} from "@material-expressive/core/navigation";
export interface LinkBoxProps extends ElementProps<"a"> {
  /** Explicit current-page state (heavier underline + aria-current);
   * otherwise derived from href + currentPath. */
  active?: boolean;
  /** Current pathname from the consumer's router. */
  currentPath?: string;
}

/**
 * Text link that reads as a link: primary color, underlined at rest. Native
 * <a>; client-side routing via onClick or a wrapper. The underline is always
 * present so an inline link remains distinguishable from body text
 * without relying on color (WCAG 1.4.1). The current page (active)
 * gets a heavier underline without changing the color.
 */
const LinkBox = defineControl<LinkBoxProps>("LinkBox", () => {
  return ({
    active,
    children,
    class: className,
    currentPath,
    href,
    ...props
  }) => {
    const isActive = active ?? isActivePath(href, currentPath);
    return (
      <a
        aria-current={isActive ? "page" : undefined}
        class={cn(
          "w-fit cursor-pointer text-primary underline decoration-1 underline-offset-2",
          isActive && "decoration-2",
          className,
        )}
        href={href}
        {...props}>
        {children}
      </a>
    );
  };
});
export {LinkBox};
