import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type TableBodyProps = ElementProps<"tbody">;
const TableBody = defineControl<TableBodyProps>("TableBody", () => {
  return ({children, class: className, ...props}) => {
    return (
      <tbody class={cn("text-body-medium", className)} {...props}>
        {children}
      </tbody>
    );
  };
});
export {TableBody};
