import {type VNodeChild} from "vue";
import {defineControl, type ElementProps} from "../../composables/control";
import Icon from "../../elements/common/Icon.vue";
import {cn} from "../../utils/helpers";
export interface BadgeProps extends ElementProps<"div"> {
  icon?: VNodeChild;
  iconLeft?: VNodeChild;
  iconRight?: VNodeChild;
  /** Content fallback when no children are passed. */
  text?: VNodeChild;
}

/** M3 large badge: shape full, error container, label-small, min 16px. */
const Badge = defineControl<BadgeProps>("Badge", () => {
  return ({
    children,
    class: className,
    icon,
    iconLeft,
    iconRight,
    text,
    ...props
  }) => {
    return (
      <div class={cn("badge", className)} {...props}>
        <Icon iconLeft={iconLeft} size={12} />
        {children ?? text}
        <Icon icon={icon} iconRight={iconRight} size={12} />
      </div>
    );
  };
});
export {Badge};
