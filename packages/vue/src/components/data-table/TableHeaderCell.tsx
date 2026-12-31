import {type VNodeChild} from "vue";
import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export interface TableHeaderCellProps extends ElementProps<"th"> {
  /** Content fallback when no children are passed. */
  data?: VNodeChild;
}
const TableHeaderCell = defineControl<TableHeaderCellProps>(
  "TableHeaderCell",
  () => {
    return ({children, class: className, data, ...props}) => {
      return (
        <th
          class={cn(
            /* text-title-small on the th itself: the UA's
             * th{font-weight:bold} beats the weight inherited from
             * thead, so the scale utility must sit at element level. */
            "min-w-max overflow-hidden px-4 py-3 text-left text-title-small",
            className,
          )}
          {...props}>
          <div class="flex size-full min-w-max flex-wrap">
            {children ?? data}
          </div>
        </th>
      );
    };
  },
);
export {TableHeaderCell};
