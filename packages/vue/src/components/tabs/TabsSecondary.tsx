import {useId} from "vue";
import {
  copyContent,
  defineControl,
  useControlled,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {onTabListKeyDown, useTabIndicator, type TabItem} from "./TabsPrimary";
import {useRipple} from "../../utils/_ripple";
export interface TabsSecondaryProps {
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
 * M3 secondary tabs: container 48, title-small labels, 2px full-width
 * indicator. Controllable via `selected` + `onChange`.
 */
const TabsSecondary = defineControl<TabsSecondaryProps>(
  "TabsSecondary",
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
      const indicatorRef = readTabIndicator(selected);
      const select = (id: string) => {
        setSelected(id);
        onChange?.(id);
      };
      return (
        <div class={cn("flex w-full flex-col", className)}>
          <div
            class="flex min-h-12 items-stretch overflow-x-auto overflow-y-hidden border-b border-outline-variant"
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
                    "state-layer relative flex w-full min-w-[100px] flex-auto items-center justify-center gap-2 px-4 text-center text-title-small transition-colors duration-200 focus-visible:-outline-offset-3 disabled:cursor-not-allowed disabled:text-on-surface/38 sm:min-w-max",
                    scrollable && "w-auto flex-none",
                    isSelected
                      ? "text-on-surface"
                      : "text-on-surface-variant hover:text-on-surface focus-visible:text-on-surface",
                  )}
                  disabled={tab.disabled}
                  id={`${prefix}-tab-${index}`}
                  key={tab.id}
                  onClick={() => select(tab.id)}
                  role="tab"
                  tabindex={isSelected ? 0 : -1}
                  type="button">
                  {tab.icon ? (
                    <span class="flex h-6 w-6 items-center justify-center leading-none">
                      {copyContent(tab.icon)}
                    </span>
                  ) : null}
                  {copyContent(tab.header)}
                  {isSelected ? (
                    <span
                      class="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary"
                      ref={indicatorRef}
                    />
                  ) : null}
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
export {TabsSecondary};
