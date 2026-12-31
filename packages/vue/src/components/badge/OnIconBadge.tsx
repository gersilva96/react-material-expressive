import {type VNodeChild} from "vue";
import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export interface OnIconBadgeProps extends ElementProps<"div"> {
  /** Count fallback when no children are passed. */
  count?: VNodeChild;
}

/**
 * Count badge anchored to the top-right corner of an icon. Place it inside
 * a relatively-positioned wrapper around the icon.
 */
const OnIconBadge = defineControl<OnIconBadgeProps>("OnIconBadge", () => {
  return ({children, class: className, count, ...props}) => {
    return (
      <div class={cn("badge onIconBadge", className)} {...props}>
        {children ?? count}
      </div>
    );
  };
});
export {OnIconBadge};
