# Carousel

Use a carousel for a collection of visual items. The [Material layouts](https://m3.material.io/components/carousel/overview) differ in cropping, scrolling and how many items share the viewport. For a static collection arranged in rows, see [Gallery](Gallery.md).

## Import and example

```tsx
import {Carousel} from "react-material-expressive";

<Carousel labels={{label: "Travel photos"}} layout="centered-hero">
  {photos.map((photo) => (
    <Carousel.Item
      key={photo.id}
      label={photo.title}
      href={photo.href}
      aspectRatio={photo.width / photo.height}>
      <img alt="" className="size-full object-cover" src={photo.src} />
    </Carousel.Item>
  ))}
</Carousel>;
```

## Layouts

| `layout`                   | Behavior                                                                                                                                      |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `multi-browse` (default)   | Large tiles, a medium preview and a small preview when at least three items are available. Snaps after scrolling.                             |
| `uncontained`              | Equal-width items can bleed through the scrolling edges.                                                                                      |
| `uncontained-multi-aspect` | Items share a height. Their width follows each item's `aspectRatio`, limited to 9/16 through 16/9.                                            |
| `hero`                     | A large tile and a small preview on compact screens. Snaps one position at a time.                                                            |
| `centered-hero`            | Centers the large tile between previews. At either end the missing preview leaves space.                                                      |
| `full-screen`              | One vertical page per item with edge-to-edge mandatory snapping. The track defaults to 100dvh. Use in portrait on compact and medium screens. |

## API

```ts
interface CarouselProps {
  children: ReactNode; // direct Carousel.Item children
  className?: string; // region
  trackClassName?: string; // scrolling area, e.g. h-64
  labels?: CarouselLabels;
  layout?: CarouselLayout; // see table
  maxItemWidth?: number; // preferred large tile width, default 400px
  snap?: boolean; // uncontained layouts only, default false
}

interface CarouselLabels {
  label?: string; // "Carousel", name of the region
  showAll?: string; // "Show all"
  showLess?: string; // "Show less"
}

interface CarouselItemProps {
  children: ReactNode;
  className?: string;
  label: string; // accessible name before the automatic position and count
  aspectRatio?: number; // width / height, default 1 for multi-aspect
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
}
```

## Interaction and limitations

- Give each collection a distinct accessible name. Items with `href` render as links, those with only `onClick` as buttons, and static items as focusable groups. Avoid nested interactive controls in links and buttons.
- Tab, arrow keys and Home/End move between items. Down moves to **Show all** in a horizontal carousel. This control switches the same items to a vertical list inline, so they can be viewed without horizontal scrolling. Full-screen carousels scroll vertically already. See [accessibility](https://m3.material.io/components/carousel/accessibility).
- Multi-browse and hero layouts interpolate masks over fixed-size media as the scroll position changes. Keep important imagery near the middle. The item count adjusts to the available width in multi-browse and start-aligned hero. The preferred width is a sizing hint, with a 120px minimum hint. Centered hero always reserves one large slot.
- Each step in the three masked layouts spans a large tile and the gap beside it.
  The media stays centered and unscaled between two moving rounded edges.
  Native scroll timelines and the scroll-event fallback use the same positions.
  Keyboard navigation reveals the fixed snap slot before focusing the item,
  even when its current crop is completely hidden.
- Reduced motion disables parallax and changing widths in masked layouts. A track narrower than 200px also falls back to uniform widths. The two uncontained layouts preserve their item proportions.
- Use `trackClassName` to override the default 208px horizontal track height, which includes 8px above and below. The consumer chooses when to switch layouts, particularly when leaving a portrait orientation. See [guidelines](https://m3.material.io/components/carousel/guidelines) and [measurements](https://m3.material.io/components/carousel/specs).
