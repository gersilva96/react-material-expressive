import {defineControl} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {type AppBarRowProps} from "./SmallAppBar";

/** M3 center-aligned top app bar: the small app bar with centered title text
 * (M3E merged center-aligned into small as a configuration). Height 64,
 * title-large centered (+ optional label-medium subtitle). */
const CenterAppBar = defineControl<AppBarRowProps>("CenterAppBar", () => {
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
        <div class="flex w-12 shrink-0 items-center">{leftElement}</div>
        <div class="flex w-full min-w-0 flex-col items-center justify-center px-3 text-center">
          <h1 class="max-w-full truncate text-title-large">
            {title ?? children}
          </h1>
          {subtitle ? (
            <p class="max-w-full truncate text-label-medium text-on-surface-variant">
              {subtitle}
            </p>
          ) : null}
        </div>
        <div class="flex w-12 min-w-max shrink-0 flex-row items-center justify-end">
          {rightElement}
        </div>
      </div>
    );
  };
});
export {CenterAppBar};
