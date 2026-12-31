import {type VNodeChild} from "vue";
import {defineControl} from "../../composables/control";
import {cn} from "../../utils/helpers";
export interface CollapsingAppBarProps {
  centered?: boolean;
  children?: VNodeChild;
  class?: string;
  leftElement?: VNodeChild;
  rightElement?: VNodeChild;
  /** Supporting line under the title (label-large). */
  subtitle?: VNodeChild;
  /** Title fallback when no children are passed. */
  title?: VNodeChild;
}

/** M3E medium top app bar (flexible): headline-medium title at the bottom,
 * height 112 (136 with a subtitle). The M3 baseline medium app bar is no
 * longer recommended; this is the flexible default. */
const MediumAppBar = defineControl<CollapsingAppBarProps>(
  "MediumAppBar",
  () => {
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
            // height token + bottom padding so total = spec height with
            // the title baseline-bottom-aligned (mt-auto on the block):
            // 112 / 136 with subtitle.
            hasSubtitle ? "min-h-34 pb-4" : "min-h-28 pb-3",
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
            <h1 class="text-headline-medium">{title ?? children}</h1>
            {hasSubtitle ? (
              <p class="text-label-large text-on-surface-variant">{subtitle}</p>
            ) : null}
          </div>
        </div>
      );
    };
  },
);
export {MediumAppBar};
