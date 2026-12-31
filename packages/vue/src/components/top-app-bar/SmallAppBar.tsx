import {type VNodeChild} from "vue";
import {defineControl} from "../../composables/control";
import {cn} from "../../utils/helpers";
export interface AppBarRowProps {
  children?: VNodeChild;
  class?: string;
  leftElement?: VNodeChild;
  rightElement?: VNodeChild;
  /** Optional supporting line under the title (label-medium, M3E). */
  subtitle?: VNodeChild;
  /** Title fallback when no children are passed. */
  title?: VNodeChild;
}

/** M3 small top app bar: height 64, bar padding 4, title-large start-aligned
 * (+ optional label-medium subtitle, M3E). */
const SmallAppBar = defineControl<AppBarRowProps>("SmallAppBar", () => {
  return ({
    children,
    class: className,
    leftElement,
    rightElement,
    subtitle,
    title,
  }) => {
    return (
      <div
        class={cn(
          "flex h-16 w-full items-center px-1 text-on-surface",
          className,
        )}>
        {leftElement ? (
          <div class="flex shrink-0 items-center">{leftElement}</div>
        ) : null}
        <div class="flex w-full min-w-0 flex-col justify-center px-3">
          <h1 class="truncate text-title-large">{title ?? children}</h1>
          {subtitle ? (
            <p class="truncate text-label-medium text-on-surface-variant">
              {subtitle}
            </p>
          ) : null}
        </div>
        {rightElement ? (
          <div class="flex min-w-max shrink-0 flex-row items-center">
            {rightElement}
          </div>
        ) : null}
      </div>
    );
  };
});
export {SmallAppBar};
