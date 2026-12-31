import {type VNodeChild} from "vue";
import {defineControl, type MouseEventHandler} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
export interface SearchItemProps {
  children?: VNodeChild;
  class?: string;
  label?: VNodeChild;
  leftElement?: VNodeChild;
  onClick?: MouseEventHandler;
  rightElement?: VNodeChild;
}

/** M3 search suggestion row: height 56, body-large, state layer. */
const SearchItem = defineControl<SearchItemProps>("SearchItem", () => {
  useRipple();
  return ({
    children,
    class: className,
    label,
    leftElement,
    onClick,
    rightElement,
  }) => {
    return (
      <button
        data-search-item=""
        class={cn(
          "state-layer flex h-14 w-full shrink-0 cursor-pointer items-center justify-start px-4 text-body-large text-on-surface",
          className,
        )}
        onClick={onClick}
        type="button">
        {leftElement ? (
          <span class="mr-4 flex h-6 w-6 shrink-0 items-center justify-center leading-none text-on-surface-variant">
            {leftElement}
          </span>
        ) : null}
        <span class="flex w-full items-center gap-4 truncate text-left">
          {label ?? children}
        </span>
        {rightElement ? (
          <span class="flex min-w-max pl-7 text-body-small text-on-surface-variant">
            {rightElement}
          </span>
        ) : null}
      </button>
    );
  };
});
export {SearchItem};
