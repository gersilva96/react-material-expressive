import {type VNodeChild, type CSSProperties} from "vue";
import {
  defineControl,
  type MouseEventHandler,
  lengths,
} from "../../composables/control";
import {Media, type MediaInjectionProps} from "../../elements/common/_media";
import {cn, type ImageSrc} from "../../utils/helpers";
import {Badge} from "../badge/Badge";
import {DotBadge} from "../badge/DotBadge";
import {OnIconBadge} from "../badge/OnIconBadge";
export interface AvatarProps extends MediaInjectionProps {
  alt?: string;
  /** Show a large badge (top-right). */
  badge?: boolean;
  /** Class override for the badge (e.g. a different container color). */
  badgeColor?: string;
  badgeIcon?: VNodeChild;
  badgeText?: string;
  class?: string;
  /** Show a small dot badge (top-right). */
  dotBadge?: boolean;
  height?: number;
  /** Initials (or any short text) shown when there is no image. */
  name?: string;
  onClick?: MouseEventHandler;
  /** Fallback node when there is no image nor name. */
  placeholder?: VNodeChild;
  radius?: number;
  /** Animated decorative ring (token-based gradient). */
  ring?: boolean;
  size?: number;
  /** Show a count badge overlapping the avatar. */
  smallBadge?: boolean;
  src?: ImageSrc;
  style?: CSSProperties;
  width?: number;
}
const PersonIcon = defineControl<Record<never, never>>("PersonIcon", () => {
  return () => {
    return (
      <svg
        aria-hidden="true"
        fill="currentColor"
        height={18}
        viewBox="0 0 24 24"
        width={18}>
        <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-3.34 0-8 1.67-8 5v1h16v-1c0-3.33-4.66-5-8-5Z" />
      </svg>
    );
  };
});

/**
 * Avatar with optional badges and decorative ring. Media is injectable
 * (render > image > children) with a native <img> fallback; initials or a
 * placeholder icon show when there is no image.
 */
const Avatar = defineControl<AvatarProps>("Avatar", () => {
  return ({
    alt,
    badge,
    badgeColor,
    badgeIcon,
    badgeText,
    children,
    class: className,
    dotBadge,
    height,
    image,
    name,
    onClick,
    placeholder,
    radius = 9999,
    render,
    ring,
    size = 40,
    smallBadge,
    src,
    style,
    width,
  }) => {
    const w = width ?? size;
    const h = height ?? size;
    return (
      <div class={cn("relative inline-flex", className)} style={lengths(style)}>
        <div
          class="relative z-10 flex items-center justify-center overflow-hidden bg-primary-container text-title-medium text-on-primary-container"
          onClick={onClick}
          style={lengths({
            borderRadius: radius,
            height: h,
            width: w,
          })}>
          <span class="flex overflow-hidden px-1 text-center text-ellipsis whitespace-nowrap">
            {name || placeholder || <PersonIcon />}
          </span>
          <Media
            alt={alt ?? (typeof name === "string" ? name : "")}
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
          <span class="absolute -top-0.5 -right-0.5 z-20">
            <Badge class={badgeColor} icon={badgeIcon} text={badgeText} />
          </span>
        ) : null}
        {dotBadge ? (
          <span class="absolute top-0 right-0 z-20">
            <DotBadge class={badgeColor} />
          </span>
        ) : null}
        {smallBadge ? (
          <OnIconBadge class={cn("z-20", badgeColor)} count={badgeText} />
        ) : null}

        {ring ? (
          <div
            aria-hidden="true"
            class="absolute -top-1 -left-1 z-0 flex animate-spin-lazy bg-conic from-primary via-tertiary to-primary p-0.5"
            style={lengths({
              borderRadius: radius,
              height: h + 8,
              width: w + 8,
            })}>
            <div
              class="size-full bg-surface"
              style={lengths({
                borderRadius: radius,
              })}
            />
          </div>
        ) : null}
      </div>
    );
  };
});
export {Avatar};
