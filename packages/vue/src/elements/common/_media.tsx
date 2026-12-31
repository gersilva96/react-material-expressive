import {type VNodeChild, type CSSProperties} from "vue";
import {
  defineControl,
  useAfterPatch,
  useDraft,
  lengths,
} from "../../composables/control";
// Internal media helper — NOT exported from any public barrel.
// Centralizes the framework-agnostic media contract used by image-like
// components (Avatar, Img, MediaFrame consumers, Stories items,
// PerspectiveImage...): the consumer can inject its own media node, and the
// library falls back to a native <img> with object-fit + hide-on-error.

import {getSrc, type ImageSrc} from "../../utils/helpers";
export type ObjectFit = "fill" | "contain" | "cover" | "none" | "scale-down";

/** Context handed to a `render` prop so custom media (e.g. a framework
 * image component) can reuse the resolved src and layout classes. */
export interface MediaRenderContext {
  alt: string;
  class: string;
  src?: string;
  style: CSSProperties;
}

/** Shared injection props for image-like components.
 * Priority: render > image > children > native <img>. */
export interface MediaInjectionProps {
  /** Fallback media node (lowest injection priority). */
  children?: VNodeChild;
  /** Pre-built media node, e.g. `<Image .../>` from a framework. */
  image?: VNodeChild;
  /** Full-control render prop; receives the resolved src and classes. */
  render?: (media: MediaRenderContext) => VNodeChild;
}
interface NativeImgProps {
  alt: string;
  class?: string;
  objectFit?: ObjectFit;
  src: string;
  style?: CSSProperties;
}

/** Native <img> that removes itself when the source fails to load, letting
 * the placeholder underneath show through. */
const NativeImg = defineControl<NativeImgProps>("NativeImg", () => {
  const readErrored = useDraft<boolean>();
  const syncImage = useAfterPatch();
  return ({alt, class: className, objectFit = "cover", src, style}) => {
    const [errored, setErrored] = readErrored(false);
    syncImage(() => {
      setErrored(false);
    }, [src]);
    if (errored) return null;
    return (
      <img
        alt={alt}
        class={className}
        onError={() => setErrored(true)}
        src={src}
        style={lengths({
          objectFit,
          ...style,
        })}
      />
    );
  };
});
export interface MediaProps extends MediaInjectionProps {
  alt?: string;
  class?: string;
  objectFit?: ObjectFit;
  src?: ImageSrc | null;
  style?: CSSProperties;
}

/** Resolves the media node according to the injection priority. Returns
 * null when nothing can be rendered (caller decides the placeholder). */
export const Media = defineControl<MediaProps>("Media", () => {
  return ({
    alt = "",
    children,
    class: className = "",
    image,
    objectFit = "cover",
    render,
    src,
    style,
  }) => {
    const resolvedSrc = getSrc(src);
    if (render) {
      return render({
        alt,
        class: className,
        src: resolvedSrc,
        style: {
          objectFit,
          ...style,
        },
      });
    }
    if (image) return image;
    if (children) return children;
    if (!resolvedSrc) return null;
    return (
      <NativeImg
        alt={alt}
        class={className}
        objectFit={objectFit}
        src={resolvedSrc}
        style={style}
      />
    );
  };
});
