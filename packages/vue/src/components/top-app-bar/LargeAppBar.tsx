import {defineControl} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {type CollapsingAppBarProps} from "./MediumAppBar";

/** M3E large top app bar (flexible): display-small title at the bottom,
 * height 120 (152 with a subtitle). The M3 baseline large app bar is no
 * longer recommended; this is the flexible default. */
const LargeAppBar = defineControl<CollapsingAppBarProps>("LargeAppBar", () => {
  return ({
    centered,
    children,
    class: className,
    leftElement,
    rightElement,
    subtitle,
    title,
  }) => {
    const hasSubtitle = subtitle != null;
    return (
      <div
        class={cn(
          "flex w-full flex-col text-on-surface",
          // flexible 120 / 152 with subtitle (mt-auto pushes the title
          // block to just above the bottom padding).
          hasSubtitle ? "min-h-38 pb-5" : "min-h-30 pb-3",
          className,
        )}>
        <div class="flex h-16 w-full items-center justify-between px-1">
          <div class="flex shrink-0 items-center">{leftElement}</div>
          <div class="flex min-w-max shrink-0 flex-row items-center">
            {rightElement}
          </div>
        </div>
        <div
          class={cn(
            "mt-auto flex w-full flex-col px-4",
            centered && "items-center text-center",
          )}>
          <h1 class="text-display-small">{title ?? children}</h1>
          {hasSubtitle ? (
            <p class="text-title-medium text-on-surface-variant">{subtitle}</p>
          ) : null}
        </div>
      </div>
    );
  };
});
export {LargeAppBar};
