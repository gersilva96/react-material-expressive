import {type VNodeChild} from "vue";
import {defineControl, type MouseEventHandler} from "../../composables/control";
import Icon from "../../elements/common/Icon.vue";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
import {resolveActive} from "@material-expressive/core/navigation";
import {DotBadge} from "../badge/DotBadge";
import {OnIconBadge} from "../badge/OnIconBadge";
export interface NavRailItemProps {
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
 * M3E navigation rail destination: a single always-row pill whose width
 * is driven live by the rail's animating width (collapsed 56x32 with the
 * `label-medium` below; expanded a full-width 56dp `label-large` row).
 * The below-label collapses while the side-label reveals inside the
 * growing pill, so the morph is continuous like Compose's. The indicator
 * springs width/alpha from the center on selection and hosts the press
 * ripple. Native <a> when href is given.
 */
const NavRailItem = defineControl<NavRailItemProps>("NavRailItem", () => {
  useRipple();
  return ({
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
    const isActive = resolveActive(active, href, currentPath);
    const Comp = href ? "a" : "button";
    return (
      <Comp
        aria-current={isActive ? "page" : undefined}
        class={cn("railItem navItem group", isActive && "navActive", className)}
        href={href}
        onClick={onClick}
        target={target}
        type={href ? undefined : "button"}>
        <span class="navPill railRowPill state-layer">
          <span aria-hidden="true" class="navIndicator" />
          <span aria-hidden="true" class="navHit" />
          <span class="navIcon">
            <Icon icon={isActive && activeIcon ? activeIcon : icon} size={24} />
            {badge ? (
              <OnIconBadge class={badgeColor} count={badgeText} />
            ) : null}
            {dotBadge ? (
              <DotBadge class={cn("absolute top-0 right-0", badgeColor)} />
            ) : null}
          </span>
          {label ? (
            <span aria-hidden="true" class="railSide">
              <span class="navLabel">{label}</span>
            </span>
          ) : null}
        </span>
        {label ? (
          <span class="railBelow">
            <span class="navLabel">{label}</span>
          </span>
        ) : null}
      </Comp>
    );
  };
});
export {NavRailItem};
