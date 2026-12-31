import {type VNodeChild} from "vue";
import {defineControl} from "../../composables/control";
import {cn} from "../../utils/helpers";
export interface TextContainerProps {
  children?: VNodeChild;
  class?: string;
  /** Content fallback when no children are passed. */
  data?: VNodeChild;
  /** Width class (default w-[300px]) to keep long text readable. */
  width?: string;
}

/** Fixed-width wrapper for long text inside table cells. */
const TableTextContainer = defineControl<TextContainerProps>(
  "TableTextContainer",
  () => {
    return ({children, class: className, data, width}) => {
      return (
        <div class={cn("flex", width ?? "w-[300px]", className)}>
          {children ?? data}
        </div>
      );
    };
  },
);
export {TableTextContainer};
