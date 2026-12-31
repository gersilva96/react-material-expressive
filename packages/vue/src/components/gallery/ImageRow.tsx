import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type ImageRowProps = ElementProps<"div">;

/** Horizontal row inside a Gallery (8dp gap). */
const ImageRow = defineControl<ImageRowProps>("ImageRow", () => {
  return ({children, class: className, ...props}) => {
    return (
      <div class={cn("flex flex-row gap-2", className)} {...props}>
        {children}
      </div>
    );
  };
});
export {ImageRow};
