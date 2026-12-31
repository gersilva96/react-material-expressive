import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type DialogBodyProps = ElementProps<"div">;
const DialogBody = defineControl<DialogBodyProps>("DialogBody", () => {
  return ({children, class: className, ...props}) => {
    return (
      <div
        class={cn(
          "flex w-full flex-col gap-3 text-body-medium text-on-surface-variant",
          className,
        )}
        {...props}>
        {children}
      </div>
    );
  };
});
export {DialogBody};
