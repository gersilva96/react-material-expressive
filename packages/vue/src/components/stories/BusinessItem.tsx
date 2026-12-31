import {
  defineControl,
  type MouseEventHandler,
  lengths,
} from "../../composables/control";
import {Media, type MediaInjectionProps} from "../../elements/common/_media";
import {cn, type ImageSrc} from "../../utils/helpers";
export interface BusinessItemProps extends MediaInjectionProps {
  alt?: string;
  class?: string;
  height?: number;
  onClick?: MouseEventHandler;
  radius?: number;
  /** Static primary ring. */
  ring?: boolean;
  src?: ImageSrc;
  /** Label below (label-large, start-aligned). */
  text?: string;
  width?: number;
}

/**
 * Story item for brand/business content: rounded media with an optional
 * primary ring and a start-aligned label. Media is injectable.
 */
const BusinessItem = defineControl<BusinessItemProps>("BusinessItem", () => {
  return ({
    alt,
    children,
    class: className,
    height = 64,
    image,
    onClick,
    radius = 9999,
    render,
    ring,
    src,
    text,
    width = 64,
  }) => {
    return (
      <div class={cn("flex max-w-min flex-col", className)}>
        <div
          class={cn("flex items-center p-0.5", ring && "ring-2 ring-primary")}
          style={lengths({
            borderRadius: radius,
          })}>
          <div
            class="relative flex cursor-pointer items-center justify-center overflow-hidden bg-surface-container-low text-body-small text-on-surface-variant"
            onClick={onClick}
            style={lengths({
              borderRadius: radius,
              height,
              width,
            })}>
            <Media
              alt={alt ?? text ?? ""}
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
        </div>
        {text ? (
          <div class="flex w-full items-center justify-start px-2 pt-2 text-left text-label-large leading-tight text-on-surface">
            {text}
          </div>
        ) : null}
      </div>
    );
  };
});
export {BusinessItem};
