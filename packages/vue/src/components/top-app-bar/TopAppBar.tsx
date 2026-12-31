import {type VNodeChild} from "vue";
import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {CenterAppBar} from "./CenterAppBar";
import {LargeAppBar} from "./LargeAppBar";
import {MediumAppBar} from "./MediumAppBar";
import {SmallAppBar} from "./SmallAppBar";
export type TopAppBarProps = ElementProps<"header">;

/**
 * M3 top app bar container (surface at rest; swap to surface-container on
 * scroll via className). Compose with TopAppBar.Small / .Center / .Medium /
 * .Large.
 */
const TopAppBarRoot = defineControl<TopAppBarProps>("TopAppBar", () => {
  return ({children, class: className, ...props}) => {
    return (
      <header
        class={cn("flex w-full flex-col bg-surface text-on-surface", className)}
        {...props}>
        {children}
      </header>
    );
  };
});
export interface SearchAppBarProps {
  children?: VNodeChild;
  class?: string;
  leftElement?: VNodeChild;
  rightElement?: VNodeChild;
}
const SearchAppBar = defineControl<SearchAppBarProps>("SearchAppBar", () => {
  return ({children, class: className, leftElement, rightElement}) => {
    return (
      <div
        class={cn("flex min-h-16 w-full items-center gap-2 px-3", className)}>
        {leftElement}
        <div class="flex min-w-0 flex-1 justify-center">{children}</div>
        {rightElement}
      </div>
    );
  };
});
const TopAppBar: typeof TopAppBarRoot & {
  Search: typeof SearchAppBar;
  Small: typeof SmallAppBar;
  Medium: typeof MediumAppBar;
  Large: typeof LargeAppBar;
  Center: typeof CenterAppBar;
} = Object.assign(TopAppBarRoot, {
  Search: SearchAppBar,
  Small: SmallAppBar,
  Medium: MediumAppBar,
  Large: LargeAppBar,
  Center: CenterAppBar,
});

export {TopAppBar};
