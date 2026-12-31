import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type CardFooterProps = ElementProps<"div">;
const CardFooter = defineControl<CardFooterProps>("CardFooter", () => {
  return ({children, class: className, ...props}) => {
    return (
      <div
        class={cn("flex h-fit w-full flex-row items-center gap-3", className)}
        {...props}>
        {children}
      </div>
    );
  };
});
export {CardFooter};
