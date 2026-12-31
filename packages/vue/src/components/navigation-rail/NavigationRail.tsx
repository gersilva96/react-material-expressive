import {shallowRef, type VNodeChild} from "vue";
import {defineControl, type MouseEventHandler} from "../../composables/control";
import Icon from "../../elements/common/Icon.vue";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
import {IconButton} from "../button/IconButton";
import {useDismissable} from "../_useDismissable";
import {useFocusTrap} from "../_useFocusTrap";
import {useScrollLock} from "../_useScrollLock";
import {MenuGlyph} from "./_MenuGlyph";
import {NavRailItem} from "./NavRailItem";
export interface NavigationRailLabels {
  /** aria-label for the menu button while collapsed (click expands).
   * Default "Expand". */
  expand?: string;
  /** aria-label for the menu button while expanded (click collapses).
   * Default "Collapse". */
  collapse?: string;
  /** Accessible name for the FAB. Falls back to a string `fabLabel`; set
   * this to name an icon-only FAB (the label is visually hidden while the
   * rail is collapsed). */
  fab?: string;
}
const NAVIGATION_RAIL_LABELS: Required<NavigationRailLabels> = {
  expand: "Expand",
  collapse: "Collapse",
  fab: "",
};
export interface NavigationRailProps {
  /** Bottom-aligned slot. */
  bottom?: VNodeChild;
  /** Destinations (NavigationRail.Item list). */
  children?: VNodeChild;
  class?: string;
  /** Expanded rail (220dp): items morph to full-width rows and the FAB
   * extends. Drive it from the menu button (rendered when `onMenuClick`
   * is set). */
  expanded?: boolean;
  /** Use an external button to reveal an entirely hidden rail. */
  hideWhenCollapsed?: boolean;
  /** FAB icon (24px box). Renders the rail FAB, which morphs into an
   * extended FAB while the rail expands. */
  fabIcon?: VNodeChild;
  /** Extended-FAB label revealed when expanded. */
  fabLabel?: VNodeChild;
  /** Customizable accessible names (the menu button's aria-label). */
  labels?: NavigationRailLabels;
  /** Icon for the menu button while collapsed. Defaults to the M3 `menu`
   * glyph drawn by the library. */
  menuIcon?: VNodeChild;
  /** Icon for the menu button while expanded. Defaults to the M3
   * `menu_open` glyph drawn by the library. */
  menuOpenIcon?: VNodeChild;
  /** Toggle handler for the menu button. Providing it renders the menu
   * button above the FAB; the library draws the default M3 menu icon,
   * swapping `menu` → `menu_open` with `expanded` (override either glyph
   * with `menuIcon`/`menuOpenIcon`). Wire it to flip `expanded`. */
  onMenuClick?: MouseEventHandler;
  /** The expanded state overlays the content as a full-window modal
   * drawer (fixed full height matching the 32% scrim, surface-container,
   * level 2, large end corners) instead of pushing it. The collapsed
   * footprint stays in the layout; the overlay surface eases back to the
   * resting rail as it collapses on close. */
  modal?: boolean;
  /** 80dp collapsed width instead of the default 96dp. */
  narrow?: boolean;
  onFabClick?: MouseEventHandler;
  /** Modal dismiss (scrim click / Escape). */
  onClose?: () => void;
}

/**
 * M3E navigation rail: collapsed 96dp (80 with `narrow`) on `surface`
 * with 44dp top spacing; `expanded` morphs it to a 220dp rail with
 * full-width row items (the spec's replacement for the navigation
 * drawer), springing the width (default-spatial; fast-spatial when
 * `modal`) while item faces crossfade. Compose with NavigationRail.Item.
 */
const NavigationRailRoot = defineControl<NavigationRailProps>(
  "NavigationRail",
  () => {
    useRipple();
    const readDismissable = useDismissable();
    const panel = shallowRef<HTMLElement | null>(null);
    const readScrollLock = useScrollLock();
    const readFocusTrap = useFocusTrap();
    return ({
      bottom,
      children,
      class: className,
      expanded,
      hideWhenCollapsed,
      fabIcon,
      fabLabel,
      labels,
      menuIcon,
      menuOpenIcon,
      modal,
      narrow,
      onFabClick,
      onClose,
      onMenuClick,
    }) => {
      const l = {
        ...NAVIGATION_RAIL_LABELS,
        ...labels,
      };
      const fabAriaLabel =
        l.fab || (typeof fabLabel === "string" ? fabLabel : undefined);
      const isModalOpen = !!modal && !!expanded;
      const scrim = readDismissable(isModalOpen, 250);
      // `.railModalOpen` pins the overlay `fixed` to the full window height (like
      // the scrim) while OPEN (synchronously via `expanded`, not the post-paint
      // `scrim.mounted` which lags a frame) AND while CLOSING (`scrim.exiting`),
      // so the drawer keeps the available height through the collapse. The surface
      // (fill/shadow/corners) rides `railExpanded` so it eases out in lockstep
      // with the width — a smooth deflate (see styles.css for why this is
      // preferred over Compose's constant-surface + layer unmount).
      const modalOpen = !!modal && (!!expanded || scrim.exiting);
      readScrollLock(isModalOpen);
      const trap = readFocusTrap(
        panel,
        isModalOpen,
        "button:not(:disabled),a[href]",
        onClose,
      );
      if (hideWhenCollapsed && !expanded) return null;
      const rail = (
        <nav
          ref={panel}
          tabindex={isModalOpen ? -1 : undefined}
          onKeydown={isModalOpen ? trap : undefined}
          class={cn(
            "rail",
            narrow && "railNarrow",
            expanded && "railExpanded",
            modal && "railModal",
            modalOpen && "railModalOpen",
            className,
          )}>
          {onMenuClick || fabIcon ? (
            <div class="railHeader">
              {onMenuClick ? (
                <div class="railSlot">
                  <IconButton
                    aria-expanded={!!expanded}
                    aria-label={expanded ? l.collapse : l.expand}
                    icon={
                      expanded
                        ? (menuOpenIcon ?? <MenuGlyph open />)
                        : (menuIcon ?? <MenuGlyph open={false} />)
                    }
                    onClick={onMenuClick}
                    variant="standard"
                  />
                </div>
              ) : null}
              {fabIcon ? (
                <button
                  aria-label={fabAriaLabel}
                  class="railFab state-layer"
                  onClick={onFabClick}
                  type="button">
                  <Icon icon={fabIcon} size={24} />
                  <span class="railFabLabel">
                    <span>{fabLabel}</span>
                  </span>
                </button>
              ) : null}
            </div>
          ) : null}
          <div class="railItems">{children}</div>
          {bottom ? (
            <div class="railBottom">
              <div class="railSlot">{bottom}</div>
            </div>
          ) : null}
        </nav>
      );
      if (!modal) return rail;
      return (
        <div
          class={cn(
            "relative h-full",
            hideWhenCollapsed ? "w-0" : narrow ? "w-20" : "w-24",
          )}>
          {scrim.mounted ? (
            <div
              class={cn(
                "fixed inset-0 z-[var(--md-sys-z-modal)] bg-scrim/32",
                scrim.exiting
                  ? "animate-scrim-drawer-out"
                  : "animate-scrim-drawer-in",
              )}
              onClick={onClose}
            />
          ) : null}
          {rail}
        </div>
      );
    };
  },
);
const NavigationRail: typeof NavigationRailRoot & {Item: typeof NavRailItem} =
  Object.assign(NavigationRailRoot, {Item: NavRailItem});
export {NavigationRail};
