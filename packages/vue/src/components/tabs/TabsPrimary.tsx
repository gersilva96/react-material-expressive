import {shallowRef, type VNodeChild, useId} from "vue";
import {
  copyContent,
  defineControl,
  useAfterPatch,
  useControlled,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";

/* M3 Expressive tab-indicator motion = the default-spatial spring (Compose
 * `MotionSchemeKeyTokens.DefaultSpatial`, same spring the nav indicators
 * use), read from the token so it stays a single source of truth. The mw
 * 250ms emphasized was pre-Expressive. */
let cachedIndicatorEasing: string | null = null;
function indicatorEasing() {
  if (cachedIndicatorEasing !== null) return cachedIndicatorEasing;
  const fallback = "cubic-bezier(0.2, 0, 0, 1)";
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue("--md-sys-motion-spring-default-spatial")
    .trim();
  cachedIndicatorEasing = value || fallback;
  return cachedIndicatorEasing;
}

/**
 * Internal: slides the active-tab indicator from its previous position
 * (FLIP) with the default-spatial spring (450ms). Returns the ref to attach
 * to the indicator of the currently selected tab.
 */
export function useTabIndicator() {
  const indicatorRef = shallowRef<HTMLSpanElement | null>(null);
  const previousRect = shallowRef<DOMRect | null>(null);
  const syncIndicator = useAfterPatch();
  return (selected: string) => {
    syncIndicator(() => {
      const indicator = indicatorRef.value;
      if (!indicator) return;
      const next = indicator.getBoundingClientRect();
      const previous = previousRect.value;
      previousRect.value = next;
      if (!previous || next.width === 0) return;
      const dx = previous.left - next.left;
      const scale = previous.width / next.width;
      if (dx === 0 && scale === 1) return;
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
        return;
      indicator.animate?.(
        [
          {
            transform: `translateX(${dx}px) scaleX(${scale})`,
          },
          {
            transform: "none",
          },
        ],
        {
          duration: 450,
          easing: indicatorEasing(),
        },
      );
    }, [selected]);
    return indicatorRef;
  };
}

/**
 * Shared roving-focus keyboard handler for a tablist: Left/Right move between
 * enabled tabs (with wrap), Home/End jump to the first/last, and the tab is
 * activated as focus lands on it (automatic activation, WAI-ARIA tabs).
 */
export function onTabListKeyDown(
  event: KeyboardEvent,
  tabs: {
    disabled?: boolean;
    id: string;
  }[],
  selected: string,
  select: (id: string) => void,
) {
  const enabled = tabs.filter((tab) => !tab.disabled);
  if (!enabled.length) return;
  const current = enabled.findIndex((tab) => tab.id === selected);
  let next: number;
  switch (event.key) {
    case "ArrowRight":
      next = (current + 1) % enabled.length;
      break;
    case "ArrowLeft":
      next = (current - 1 + enabled.length) % enabled.length;
      break;
    case "Home":
      next = 0;
      break;
    case "End":
      next = enabled.length - 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  const target = enabled[next];
  if (!target) return;
  select(target.id);
  const buttons = (
    event.currentTarget as HTMLElement
  ).querySelectorAll<HTMLElement>('[role="tab"]:not(:disabled)');
  const button = buttons[next];
  button?.focus();
  // Native focus can leave a partially visible tab clipped on narrow rows.
  button?.scrollIntoView?.({
    block: "nearest",
    inline: "nearest",
  });
}
export interface TabItem {
  /** Panel content rendered below when the tab is selected. */
  content?: VNodeChild;
  disabled?: boolean;
  header?: VNodeChild;
  icon?: VNodeChild;
  id: string;
}
export interface TabsPrimaryProps {
  class?: string;
  defaultSelected?: string;
  onChange?: (id: string) => void;
  /** Class for the selected tab's panel. */
  panelClassName?: string;
  scrollable?: boolean;
  selected?: string;
  tabs: TabItem[];
}

/**
 * M3 primary tabs: container 48 (64 with icon), title-small labels, 3px
 * content-width indicator with full top corners. Controllable via
 * `selected` + `onChange`.
 */
const TabsPrimary = defineControl<TabsPrimaryProps>(
  "TabsPrimary",
  () => {
    useRipple();
    const prefix = useId();
    const readSelection = useControlled<string>();
    const readTabIndicator = useTabIndicator();
    return ({
      class: className,
      defaultSelected,
      onChange,
      panelClassName,
      scrollable,
      selected: selectedProp,
      tabs,
    }) => {
      const [selection, setSelected] = readSelection(
        selectedProp,
        defaultSelected ?? tabs.find((tab) => !tab.disabled)?.id ?? "",
      );
      const selectedTab =
        tabs.find((tab) => !tab.disabled && tab.id === selection) ??
        tabs.find((tab) => !tab.disabled);
      const selected = selectedTab?.id ?? "";
      const hasIcons = tabs.some((tab) => tab.icon);
      const indicatorRef = readTabIndicator(selected);
      const select = (id: string) => {
        setSelected(id);
        onChange?.(id);
      };
      return (
        <div class={cn("flex h-fit w-full flex-col", className)}>
          <div
            class={cn(
              "flex items-stretch overflow-x-auto overflow-y-hidden border-b border-outline-variant",
              hasIcons ? "min-h-16" : "min-h-12",
            )}
            onKeydown={(event) =>
              onTabListKeyDown(event, tabs, selected, select)
            }
            role="tablist">
            {tabs.map((tab, index) => {
              const isSelected = tab.id === selected;
              return (
                <button
                  aria-controls={
                    isSelected && tab.content !== undefined
                      ? `${prefix}-panel`
                      : undefined
                  }
                  aria-selected={isSelected}
                  class={cn(
                    "state-layer flex w-full min-w-20 flex-auto items-center justify-center px-4 text-center text-title-small transition-colors duration-200 focus-visible:-outline-offset-3 disabled:cursor-not-allowed disabled:text-on-surface/38 sm:min-w-max",
                    scrollable && "w-auto flex-none",
                    isSelected
                      ? "text-primary"
                      : "text-on-surface-variant hover:text-on-surface focus-visible:text-on-surface",
                  )}
                  disabled={tab.disabled}
                  id={`${prefix}-tab-${index}`}
                  key={tab.id}
                  onClick={() => select(tab.id)}
                  role="tab"
                  tabindex={isSelected ? 0 : -1}
                  type="button">
                  <span class="relative flex h-full flex-col items-center justify-center gap-0.5">
                    {tab.icon ? (
                      <span class="flex h-6 w-6 items-center justify-center leading-none">
                        {copyContent(tab.icon)}
                      </span>
                    ) : null}
                    {copyContent(tab.header)}
                    {isSelected ? (
                      // Primary indicator: 3dp, inset 2dp each
                      // side, min length 24dp, fully-rounded top
                      // corners (spec: 3,3,0,0).
                      <span
                        class="absolute inset-x-0.5 bottom-0 mx-auto h-[3px] min-w-6 origin-left rounded-t-full bg-primary"
                        ref={indicatorRef}
                      />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedTab?.content !== undefined ? (
            <div
              aria-labelledby={`${prefix}-tab-${tabs.indexOf(selectedTab)}`}
              class={cn(
                "flex w-full flex-col gap-4 p-4 text-body-medium text-on-surface",
                panelClassName,
              )}
              id={`${prefix}-panel`}
              role="tabpanel">
              {copyContent(selectedTab.content)}
            </div>
          ) : null}
        </div>
      );
    };
  },
  "selected",
);
export {TabsPrimary};
