import {
  Children,
  createContext,
  isValidElement,
  KeyboardEvent,
  MouseEventHandler,
  ReactElement,
  ReactNode,
  useContext,
  useId,
  useRef,
  useState,
} from "react";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
import {useIsomorphicLayoutEffect} from "../../utils/_useIsomorphicLayoutEffect";
import {Button} from "../button/Button";
import {
  carouselGrid,
  carouselMaxWidth,
  carouselAspectRatio,
  carouselTranslations,
  type CarouselTile,
  type MaskedLayout,
} from "@material-expressive/core/carousel";

export type CarouselLayout =
  | MaskedLayout
  | "uncontained"
  | "uncontained-multi-aspect"
  | "full-screen";

export interface CarouselLabels {
  label?: string;
  showAll?: string;
  showLess?: string;
}
const CAROUSEL_LABELS: Required<CarouselLabels> = {
  label: "Carousel",
  showAll: "Show all",
  showLess: "Show less",
};

export interface CarouselProps {
  children: ReactNode;
  className?: string;
  /** Override the height of the scrolling area. */
  trackClassName?: string;
  labels?: CarouselLabels;
  layout?: CarouselLayout;
  /** Preferred maximum width of a large tile, in px. */
  maxItemWidth?: number;
  /** Optional snap scrolling in the two uncontained layouts. */
  snap?: boolean;
}

export interface CarouselItemProps {
  children: ReactNode;
  className?: string;
  /** Accessible name. The carousel adds the item's position and total. */
  label: string;
  /** Width divided by height, for uncontained multi-aspect items. */
  aspectRatio?: number;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
}

const SlideContext = createContext({position: "", full: false});

function CarouselItem({
  children,
  className,
  label,
  href,
  onClick,
}: CarouselItemProps) {
  const {position, full} = useContext(SlideContext);
  const interactive = !!(href || onClick);
  const props = {
    "aria-label": label + position,
    className: cn(
      "relative block size-full overflow-hidden text-start focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-secondary",
      !full && "rounded-extra-large",
      interactive &&
        "state-layer cursor-pointer transition-[border-radius] active:rounded-large motion-reduce:transition-none",
      className,
    ),
    onClick,
    children: <span className="relative block size-full">{children}</span>,
  };
  if (href) return <a {...props} href={href} />;
  if (onClick) return <button {...props} type="button" />;
  return <div {...props} role="group" tabIndex={0} />;
}

function Carousel({
  children,
  className,
  trackClassName,
  labels,
  layout = "multi-browse",
  maxItemWidth = 400,
  snap,
}: CarouselProps) {
  useRipple();
  const l = {...CAROUSEL_LABELS, ...labels};
  const slides = Children.toArray(children).filter(
    (child): child is ReactElement<CarouselItemProps> => isValidElement(child),
  );
  const count = slides.length;
  const id = useId();
  const track = useRef<HTMLUListElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const full = layout === "full-screen";
  const all = expanded && !full && count > 1;
  const uncontained =
    layout === "uncontained" || layout === "uncontained-multi-aspect";
  const masked = !all && !full && !uncontained;
  const maxWidth = carouselMaxWidth(maxItemWidth);

  useIsomorphicLayoutEffect(() => {
    // Expanding pushes the toggle below the list. Start browsing at the
    // first tile instead of stranding keyboard focus below the new content.
    if (all)
      track.current?.querySelector<HTMLElement>("a,button,[tabindex]")?.focus();
  }, [all]);

  // Native scrolling owns momentum and snap. Resize and motion-preference
  // changes rebuild the geometry, scrolling changes only presentation.
  useIsomorphicLayoutEffect(() => {
    const list = track.current;
    if (!list || !masked || !count) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const masks = Array.from(list.children, (slot) => {
      const left = slot.firstElementChild as HTMLElement;
      const right = left.firstElementChild as HTMLElement;
      const media = right.firstElementChild as HTMLElement;
      return [left, right, media] as const;
    });
    let animations: Animation[] = [];
    let paint: (() => void) | undefined;
    const reset = () => {
      for (const animation of animations) animation.cancel();
      animations = [];
      if (paint) {
        list.removeEventListener("scroll", paint);
        paint = undefined;
        for (const layers of masks)
          for (const layer of layers) layer.style.removeProperty("transform");
      }
      list.style.removeProperty("--carousel-media");
      list.style.removeProperty("--carousel-stride");
      list.style.removeProperty("--carousel-tail");
    };
    let previousWidth = -1;
    let previousRTL = false;
    let previousReduced = false;
    const measure = () => {
      const width = list.clientWidth;
      const rtl = getComputedStyle(list).direction === "rtl";
      const reduce = !!reduced?.matches;
      if (
        width === previousWidth &&
        rtl === previousRTL &&
        reduce === previousReduced
      )
        return;
      previousWidth = width;
      previousRTL = rtl;
      previousReduced = reduce;
      reset();
      if (reduce || width < 200) return;
      const grid = carouselGrid(layout, count, width, maxWidth);
      list.style.setProperty("--carousel-stride", grid.stride + "px");
      list.style.setProperty("--carousel-media", grid.large + "px");
      list.style.setProperty("--carousel-tail", grid.trailingSpace + "px");
      // Translate fixed, rounded clips instead of animating a clip path.
      // Both animation paths use exactly the same three offsets.
      const transforms = (tile: CarouselTile) =>
        carouselTranslations(tile, grid.large, rtl).map(
          (x) => `translateX(${x}px)`,
        );
      if (
        grid.distance &&
        typeof ScrollTimeline !== "undefined" &&
        typeof list.animate === "function"
      ) {
        const timeline = new ScrollTimeline({source: list, axis: "inline"});
        animations = masks.flatMap((layers, i) => {
          const stops = grid
            .stops(i)
            .map((tile) => ({offset: tile.progress, values: transforms(tile)}));
          return layers.map((layer, index) =>
            layer.animate(
              stops.map(({offset, values}) => ({
                offset,
                transform: values[index],
              })),
              {timeline, fill: "both"},
            ),
          );
        });
        return;
      }
      // Browsers without scroll timelines use the same mask geometry.
      const hidden = new Set<number>();
      paint = () => {
        const tileAt = grid.frame(list.scrollLeft);
        masks.forEach((layers, i) => {
          const tile = tileAt(i);
          if (!tile.size && hidden.has(i)) return;
          if (tile.size) hidden.delete(i);
          else hidden.add(i);
          const values = transforms(tile);
          layers.forEach((layer, index) => {
            layer.style.transform = values[index];
          });
        });
      };
      paint();
      list.addEventListener("scroll", paint, {passive: true});
    };
    measure();
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    observer?.observe(list);
    reduced?.addEventListener("change", measure);
    return () => {
      observer?.disconnect();
      reduced?.removeEventListener("change", measure);
      reset();
    };
  }, [masked, layout, count, maxWidth, children]);

  function navigate(event: KeyboardEvent<HTMLLIElement>, index: number) {
    const list = track.current;
    if (
      !list ||
      event.defaultPrevented ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey
    )
      return;
    const rtl = getComputedStyle(list).direction === "rtl";
    let next = index;
    switch (event.key) {
      case " ":
        if (event.target instanceof HTMLAnchorElement) {
          event.preventDefault();
          event.target.click();
        }
        return;
      case "ArrowRight":
        next += rtl ? -1 : 1;
        break;
      case "ArrowLeft":
        next += rtl ? 1 : -1;
        break;
      case "ArrowUp":
        if (!full && !all) return;
        next--;
        break;
      case "ArrowDown":
        if (!full && !all) {
          if (!toggle.current) return;
          event.preventDefault();
          toggle.current.focus();
          return;
        }
        next++;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const slot = list.children[next];
    // A hidden mask can be several slots away from its snap position.
    // Reveal the actual slot before the browser tries to scroll to the mask.
    if (masked)
      slot?.scrollIntoView?.({
        block: "nearest",
        inline: "nearest",
        behavior: "instant",
      });
    slot?.querySelector<HTMLElement>("a,button,[tabindex]")?.focus({
      preventScroll: masked,
    });
  }

  return (
    <section
      className={cn("w-full min-w-0 bg-surface text-on-surface", className)}
      aria-label={l.label}>
      <ul
        id={id}
        ref={track}
        tabIndex={-1}
        className={cn(
          "list-none [scrollbar-width:none]",
          all ? "grid gap-2 px-4 py-2" : "flex",
          !all &&
            (full
              ? "h-dvh snap-y snap-mandatory flex-col gap-4 overflow-y-auto"
              : "h-52 overflow-x-auto overflow-y-hidden py-2"),
          !all &&
            !full &&
            (uncontained
              ? "gap-2 ps-4 scroll-ps-4"
              : "mx-4 motion-reduce:mx-0 motion-reduce:gap-2"),
          !all && !full && (!uncontained || snap) && "snap-x snap-mandatory",
          masked && "scroll-pe-[var(--carousel-tail,0px)]",
          !all && trackClassName,
        )}>
        {slides.map((slide, i) => (
          <li
            key={slide.key}
            className={cn(
              "relative min-w-0 shrink-0",
              all ? "h-48" : "snap-start",
              full && "size-full snap-always",
              masked &&
                "pointer-events-none w-[var(--carousel-stride,80%)] last:me-[var(--carousel-tail,0px)]",
              masked && layout !== "multi-browse" && "snap-always",
              !all && layout === "uncontained" && "w-4/5",
            )}
            style={
              all
                ? undefined
                : layout === "uncontained-multi-aspect"
                  ? {
                      aspectRatio: carouselAspectRatio(slide.props.aspectRatio),
                      height: "100%",
                    }
                  : layout === "uncontained"
                    ? {maxWidth}
                    : undefined
            }
            onKeyDown={(event) => navigate(event, i)}
            onFocus={(e) => {
              if (e.target.matches(":focus-visible"))
                e.currentTarget.scrollIntoView?.({
                  block: "nearest",
                  inline: "nearest",
                });
            }}>
            <div
              className={cn(
                "relative h-full w-[var(--carousel-media,100%)]",
                masked &&
                  "motion-safe:overflow-clip motion-safe:rounded-extra-large",
              )}>
              <div
                className={
                  masked
                    ? "h-full motion-safe:overflow-clip motion-safe:rounded-extra-large"
                    : "contents"
                }>
                <div
                  className={
                    masked ? "pointer-events-auto h-full" : "contents"
                  }>
                  <SlideContext.Provider
                    value={{position: ` (${i + 1}/${count})`, full}}>
                    {slide}
                  </SlideContext.Provider>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {!full && count > 1 ? (
        <Button
          ref={toggle}
          aria-controls={id}
          aria-expanded={all}
          className="mx-1"
          variant="text"
          onClick={() => setExpanded(!all)}>
          {all ? l.showLess : l.showAll}
        </Button>
      ) : null}
    </section>
  );
}

Carousel.Item = CarouselItem;
export {Carousel};
