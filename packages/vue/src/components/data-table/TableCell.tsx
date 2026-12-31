import {type VNodeChild} from "vue";
import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export interface TableCellProps extends ElementProps<"td"> {
  /** Content fallback when no children are passed. */
  data?: VNodeChild;
}
const TableCell = defineControl<TableCellProps>("TableCell", () => {
  return ({children, class: className, data, ...props}) => {
    return (
      <td class={cn("min-w-max py-3 pl-4 pr-8", className)} {...props}>
        <span class="flex sm:min-w-max">{children ?? data}</span>
      </td>
    );
  };
});
export {TableCell};
