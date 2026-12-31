import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type TableRowProps = ElementProps<"tr">;
const TableRow = defineControl<TableRowProps>("TableRow", () => {
  return ({children, class: className, ...props}) => {
    return (
      <tr class={cn("odd:bg-surface-container/50", className)} {...props}>
        {children}
      </tr>
    );
  };
});
export {TableRow};
