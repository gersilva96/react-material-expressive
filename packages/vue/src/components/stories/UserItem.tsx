import {type VNodeChild} from "vue";
import {
  defineControl,
  type MouseEventHandler,
  lengths,
} from "../../composables/control";
import {Media, type MediaInjectionProps} from "../../elements/common/_media";
import {cn, type ImageSrc} from "../../utils/helpers";
import {Badge} from "../badge/Badge";
export interface UserItemProps extends MediaInjectionProps {
  alt?: string;
  badge?: boolean;
  badgeColor?: string;
  badgeIcon?: VNodeChild;
  badgeText?: string;
  class?: string;
  /** Bottom-centered badge (e.g. "LIVE"). */
  live?: boolean;
  liveColor?: string;
  liveIcon?: VNodeChild;
  liveText?: string;
  name?: string;
  onClick?: MouseEventHandler;
  radius?: number;
  /** Animated decorative ring (token-based gradient). */
  ring?: boolean;
  size?: number;
  src?: ImageSrc;
}

/**
 * Circular story item with optional ring, badges and name below. Media is
 * injectable (render > image > children) with a native <img> fallback.
 */
const UserItem = defineControl<UserItemProps>("UserItem", () => {
  return ({
    alt,
    badge,
    badgeColor,
    badgeIcon,
    badgeText,
    children,
    class: className,
    image,
    live,
    liveColor,
    liveIcon,
    liveText,
    name,
    onClick,
    radius = 9999,
    render,
    ring,
    size = 64,
    src,
  }) => {
    return (
      <div class={cn("relative flex max-w-min flex-col", className)}>
        <div
          class="relative z-10 flex cursor-pointer items-center justify-center overflow-hidden bg-surface-container-low text-body-small text-on-surface-variant"
          onClick={onClick}
          style={lengths({
            borderRadius: radius,
            height: size,
            width: size,
          })}>
          <Media
            alt={alt ?? name ?? ""}
            class="absolute inset-0 size-full"
            image={image}
            render={render}
            src={src}
            style={{
              borderRadius: radius,
            }}>
            {children}
          </Media>
        </div>
        {badge ? (
          <div class="absolute -top-0.5 -right-0.5 z-20 flex justify-end">
            <Badge class={badgeColor} icon={badgeIcon} text={badgeText} />
          </div>
        ) : null}
        {live ? (
          <div
            class="absolute z-20 flex w-full justify-center"
            style={lengths({
              top: size - 8,
            })}>
            <Badge
              class={liveColor}
              icon={liveIcon}
              text={liveText ?? "LIVE"}
            />
          </div>
        ) : null}
        {name ? (
          <div class="flex w-full items-center justify-center pt-2 text-center text-label-medium leading-tight text-on-surface">
            {name}
          </div>
        ) : null}
        {ring ? (
          <div
            aria-hidden="true"
            class="absolute -top-1 -left-1 z-0 flex animate-spin-lazy rounded-full bg-conic from-primary via-tertiary to-primary p-0.5"
            style={lengths({
              height: size + 8,
              width: size + 8,
            })}>
            <div class="size-full rounded-full bg-surface" />
          </div>
        ) : null}
      </div>
    );
  };
});
export {UserItem};
