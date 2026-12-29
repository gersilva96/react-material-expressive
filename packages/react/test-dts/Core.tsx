import {
  Carousel,
  type CarouselLayout,
  Slider,
  SliderDual,
} from "react-material-expressive";

const layout: CarouselLayout = "centered-hero";
export const carousel = <Carousel layout={layout}>{null}</Carousel>;
export const slider = <Slider size="xs" />;
export const dual = <SliderDual size="xl" />;

// @ts-expect-error The bundled layout must remain a literal union.
export const invalidLayout: CarouselLayout = "grid";
// @ts-expect-error A missing internal size type must not widen the prop.
export const invalidSize = <Slider size="xxl" />;
