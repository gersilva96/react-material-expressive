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
import {carouselGrid, MaskedLayout} from "@material-expressive/core/carousel";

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
    children: (
      <span className="relative block h-full w-[var(--carousel-media,100%)] [inset-inline-start:var(--carousel-crop,0px)]">
        {children}
      </span>
    ),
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
  const maxWidth = Math.max(120, maxItemWidth);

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
    const tiles = Array.from(list.children) as HTMLElement[];
    let grid: ReturnType<typeof carouselGrid> | undefined;
    const paint = () => {
      if (!grid) return;
      const tileAt = grid.frame(list.scrollLeft);
      tiles.forEach((tile, i) => {
        const {offset, size, crop} = tileAt(i);
        // Avoid rewriting off-screen media on every scroll event.
        if (!size && tile.style.getPropertyValue("--carousel-mask") === "0px")
          return;
        tile.style.setProperty("--carousel-offset", offset + "px");
        tile.style.setProperty("--carousel-mask", size + "px");
        tile.style.setProperty("--carousel-crop", crop + "px");
      });
    };
    const reset = () => {
      grid = undefined;
      list.style.removeProperty("--carousel-media");
      list.style.removeProperty("--carousel-stride");
      for (const tile of tiles) {
        tile.style.removeProperty("--carousel-offset");
        tile.style.removeProperty("--carousel-mask");
        tile.style.removeProperty("--carousel-crop");
      }
    };
    const measure = () => {
      reset();
      const width = list.clientWidth;
      if (reduced?.matches || width < 200) return;
      grid = carouselGrid(layout, count, width, maxWidth);
      list.style.setProperty("--carousel-stride", grid.stride + "px");
      list.style.setProperty("--carousel-media", grid.large + "px");
      paint();
    };
    measure();
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    observer?.observe(list);
    reduced?.addEventListener("change", measure);
    list.addEventListener("scroll", paint);
    return () => {
      observer?.disconnect();
      reduced?.removeEventListener("change", measure);
      list.removeEventListener("scroll", paint);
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
    list.children[next]
      ?.querySelector<HTMLElement>("a,button,[tabindex]")
      ?.focus();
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
          !all && trackClassName,
        )}>
        {slides.map((slide, i) => (
          <li
            key={slide.key}
            className={cn(
              "relative min-w-0 shrink-0",
              all ? "h-48" : "snap-start",
              full && "size-full snap-always",
              masked && "w-[var(--carousel-stride,80%)]",
              masked && layout !== "multi-browse" && "snap-always",
              !all && layout === "uncontained" && "w-4/5",
            )}
            style={
              all
                ? undefined
                : layout === "uncontained-multi-aspect"
                  ? {
                      aspectRatio: Math.max(
                        9 / 16,
                        Math.min(16 / 9, slide.props.aspectRatio ?? 1),
                      ),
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
            <div className="relative h-full w-[var(--carousel-mask,100%)] [inset-inline-start:var(--carousel-offset,0px)]">
              <SlideContext.Provider
                value={{position: ` (${i + 1}/${count})`, full}}>
                {slide}
              </SlideContext.Provider>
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
