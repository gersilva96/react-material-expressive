import {type VNodeChild} from "vue";
import {defineControl, type MouseEventHandler} from "../../composables/control";
import Icon from "../../elements/common/Icon.vue";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
import {resolveActive} from "@material-expressive/core/navigation";
import {DotBadge} from "../badge/DotBadge";
import {OnIconBadge} from "../badge/OnIconBadge";
import {NavBarContext} from "./_context";
export interface NavBarItemProps {
  /** Accessible name for icon-only items (when no `label` is shown). */
  "aria-label"?: string;
  /** Accessible name via an element id (alternative to aria-label). */
  "aria-labelledby"?: string;
  /** Explicit active state; otherwise derived from href + currentPath. */
  active?: boolean;
  /** Icon for the active state (spec: the filled variant). */
  activeIcon?: VNodeChild;
  badge?: boolean;
  badgeColor?: string;
  badgeText?: string;
  class?: string;
  /** Current pathname from the consumer's router. */
  currentPath?: string;
  dotBadge?: boolean;
  href?: string;
  icon?: VNodeChild;
  label?: VNodeChild;
  onClick?: MouseEventHandler;
  target?: string;
}

/**
 * M3E navigation bar destination. Vertical (default): 32x56 indicator
 * pill over the 24 icon, `label-medium` below; horizontal (bar with
 * `horizontal`): a 40dp pill holding icon + label. The indicator springs
 * its width/alpha from the center on selection and hosts the press
 * ripple. Native <a> when href is given.
 */
const NavBarItem = defineControl<NavBarItemProps>("NavBarItem", () => {
  useRipple();
  const context = NavBarContext.read();
  return ({
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    active,
    activeIcon,
    badge,
    badgeColor,
    badgeText,
    class: className,
    currentPath,
    dotBadge,
    href,
    icon,
    label,
    onClick,
    target,
  }) => {
    const {horizontal} = context.value;
    const isActive = resolveActive(active, href, currentPath);
    const Comp = href ? "a" : "button";
    const iconNode = (
      <span class="navIcon">
        <Icon icon={isActive && activeIcon ? activeIcon : icon} size={24} />
        {badge ? <OnIconBadge class={badgeColor} count={badgeText} /> : null}
        {dotBadge ? (
          <DotBadge class={cn("absolute top-0 right-0", badgeColor)} />
        ) : null}
      </span>
    );
    return (
      <Comp
        aria-current={isActive ? "page" : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        class={cn(
          "navItem group",
          horizontal ? "navItemH" : "navItemV",
          isActive && "navActive",
          className,
        )}
        href={href}
        onClick={onClick}
        target={target}
        type={href ? undefined : "button"}>
        {horizontal ? (
          <span class="navPill navPillRow state-layer">
            <span aria-hidden="true" class="navIndicator" />
            {iconNode}
            {label ? <span class="navLabel">{label}</span> : null}
          </span>
        ) : (
          <>
            <span class="navPill state-layer">
              <span aria-hidden="true" class="navIndicator" />
              <span aria-hidden="true" class="navHit" />
              {iconNode}
            </span>
            {label ? <span class="navLabel">{label}</span> : null}
          </>
        )}
      </Comp>
    );
  };
});
export {NavBarItem};
