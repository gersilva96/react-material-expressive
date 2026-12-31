import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {ImageRow} from "./ImageRow";
export type GalleryProps = ElementProps<"div">;

/**
 * Stacked media gallery (8dp gaps). Compose rows with Gallery.Row and any
 * media (e.g. Img) inside.
 */
const GalleryRoot = defineControl<GalleryProps>("Gallery", () => {
  return ({children, class: className, ...props}) => {
    return (
      <div class={cn("flex size-full flex-col gap-2", className)} {...props}>
        {children}
      </div>
    );
  };
});
const Gallery: typeof GalleryRoot & {Row: typeof ImageRow} = Object.assign(
  GalleryRoot,
  {Row: ImageRow},
);
export {Gallery};
