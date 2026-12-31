import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type DialogFooterProps = ElementProps<"div">;
const DialogFooter = defineControl<DialogFooterProps>("DialogFooter", () => {
  return ({children, class: className, ...props}) => {
    return (
      <div
        class={cn("mt-2 flex items-center justify-end gap-2", className)}
        {...props}>
        {children}
      </div>
    );
  };
});
export {DialogFooter};
