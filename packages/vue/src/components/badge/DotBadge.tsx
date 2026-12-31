import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type DotBadgeProps = ElementProps<"div">;

/** M3 small badge: 6px dot, error container. */
const DotBadge = defineControl<DotBadgeProps>("DotBadge", () => {
  return ({class: className, ...props}) => {
    return <div class={cn("dotBadge", className)} {...props} />;
  };
});
export {DotBadge};
