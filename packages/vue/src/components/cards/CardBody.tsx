import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type CardBodyProps = ElementProps<"div">;
const CardBody = defineControl<CardBodyProps>("CardBody", () => {
  return ({children, class: className, ...props}) => {
    return (
      <div class={cn("flex h-fit w-full flex-col gap-3", className)} {...props}>
        {children}
      </div>
    );
  };
});
export {CardBody};
