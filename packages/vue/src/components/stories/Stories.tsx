import {type VNodeChild} from "vue";
import {defineControl} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {BusinessItem} from "./BusinessItem";
import {UserItem} from "./UserItem";
export interface StoriesProps {
  children?: VNodeChild;
  class?: string;
}

/**
 * Horizontal scrollable story strip. Compose with Stories.User /
 * Stories.Business.
 */
const StoriesRoot = defineControl<StoriesProps>("Stories", () => {
  return ({children, class: className}) => {
    return (
      <div
        class={cn(
          "flex h-fit w-full flex-row gap-4 overflow-x-auto px-4 pt-3 pb-4",
          className,
        )}>
        {children}
      </div>
    );
  };
});
const Stories: typeof StoriesRoot & {
  Business: typeof BusinessItem;
  User: typeof UserItem;
} = Object.assign(StoriesRoot, {Business: BusinessItem, User: UserItem});

export {Stories};
