import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type CardHeaderProps = ElementProps<"div">;
const CardHeader = defineControl<CardHeaderProps>("CardHeader", () => {
  return ({children, class: className, ...props}) => {
    return (
      <div class={cn("flex flex-row items-center gap-3", className)} {...props}>
        {children}
      </div>
    );
  };
});
export {CardHeader};
