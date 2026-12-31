import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type TableHeadProps = ElementProps<"thead">;
const TableHead = defineControl<TableHeadProps>("TableHead", () => {
  return ({children, class: className, ...props}) => {
    return (
      <thead
        class={cn("bg-surface-container text-title-small", className)}
        {...props}>
        {children}
      </thead>
    );
  };
});
export {TableHead};
