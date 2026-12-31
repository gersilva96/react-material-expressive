import {type VNodeChild} from "vue";
import {defineControl} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {MenuContext} from "./_context";
export interface MenuLabelProps {
  children?: VNodeChild;
  class?: string;
  /** Optional 20px leading icon. */
  leftElement?: VNodeChild;
}

/**
 * M3E vertical-menu section label: 32 tall, label-large in
 * on-surface-variant (standard) / on-tertiary-container (vibrant), 16dp
 * inline padding with a 6dp top pad — names the group that follows.
 */
const MenuLabel = defineControl<MenuLabelProps>("MenuLabel", () => {
  const context = MenuContext.read();
  return ({children, class: className, leftElement}) => {
    const {vibrant} = context.value;
    return (
      <div
        class={cn(
          "flex min-h-8 items-center gap-2 px-4 pt-1.5 text-label-large",
          vibrant ? "text-on-tertiary-container" : "text-on-surface-variant",
          className,
        )}
        role="presentation">
        {leftElement ? (
          <span class="flex h-5 w-5 shrink-0 items-center justify-center leading-none">
            {leftElement}
          </span>
        ) : null}
        <span class="min-w-px flex-1">{children}</span>
      </div>
    );
  };
});
export {MenuLabel};
