import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type LinkContainerProps = ElementProps<"a">;

/**
 * Block-level link wrapping arbitrary content (cards, media...). Adds no
 * text styling of its own. Native <a>; client-side routing via onClick or
 * a wrapper.
 */
const LinkContainer = defineControl<LinkContainerProps>("LinkContainer", () => {
  return ({children, class: className, ...props}) => {
    return (
      <a class={cn("block w-fit cursor-pointer", className)} {...props}>
        {children}
      </a>
    );
  };
});
export {LinkContainer};
