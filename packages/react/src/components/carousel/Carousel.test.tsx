import {fireEvent, render, screen} from "@testing-library/react";
import {axe} from "jest-axe";
import {describe, expect, it, vi} from "vitest";
import {Carousel, type CarouselLayout} from "./Carousel";

const layouts: CarouselLayout[] = [
  "multi-browse",
  "hero",
  "centered-hero",
  "uncontained",
  "uncontained-multi-aspect",
  "full-screen",
];
const slides = ["Lake", "Sea", "Glacier"].map((label) => (
  <Carousel.Item label={label} key={label} href={"#" + label}>
    {label}
  </Carousel.Item>
));

describe("Carousel", () => {
  it.each(layouts)("supports arrow navigation in %s", (layout) => {
    render(<Carousel layout={layout}>{slides}</Carousel>);
    const links = screen.getAllByRole("link");
    links[0].focus();
    fireEvent.keyDown(links[0], {
      key: layout === "full-screen" ? "ArrowDown" : "ArrowRight",
    });
    expect(links[1]).toHaveFocus();
    fireEvent.keyDown(links[1], {key: "End"});
    expect(links[2]).toHaveFocus();
    fireEvent.keyDown(links[2], {key: "Home"});
    expect(links[0]).toHaveFocus();
  });
  it("expands inline without requiring a second scroll axis", async () => {
    const {container} = render(
      <Carousel labels={{label: "Lakes", showAll: "All lakes"}}>
        {slides}
      </Carousel>,
    );
    expect(screen.getByRole("region", {name: "Lakes"})).toBeVisible();
    const expand = screen.getByRole("button", {name: "All lakes"});
    expect(expand).toHaveAttribute("aria-expanded", "false");
    const first = screen.getAllByRole("link")[0];
    fireEvent.keyDown(first, {key: "ArrowDown"});
    expect(expand).toHaveFocus();
    fireEvent.click(expand);
    expect(first).toHaveFocus();
    expect(expand).toHaveAttribute("aria-expanded", "true");
    expect(await axe(container)).toHaveNoViolations();
  });
  it("changes the crop on scroll and removes it when reduced motion is enabled", () => {
    const media = Object.assign(new EventTarget(), {matches: false});
    vi.stubGlobal("matchMedia", () => media);
    const width = vi
      .spyOn(Element.prototype, "clientWidth", "get")
      .mockReturnValue(400);
    try {
      const {unmount} = render(<Carousel layout="hero">{slides}</Carousel>);
      const track = screen.getByRole("list");
      const [first, second] = screen.getAllByRole("listitem");
      const mask = (item: HTMLElement) =>
        (item.firstElementChild!.firstElementChild as HTMLElement).style
          .transform;
      const large = mask(first);
      const small = mask(second);
      expect(large).toBe("translateX(0px)");
      expect(track.style.getPropertyValue("--carousel-stride")).toBe("352px");
      expect(track.style.getPropertyValue("--carousel-tail")).toBe("48px");
      expect(small).not.toBe(large);
      expect(track.style.getPropertyValue("--carousel-media")).toBe("344px");
      fireEvent.scroll(track, {target: {scrollLeft: 352}});
      expect(mask(first)).not.toBe(large);
      expect(mask(second)).toBe(large);
      expect(track.style.getPropertyValue("--carousel-media")).toBe("344px");
      media.matches = true;
      media.dispatchEvent(new Event("change"));
      expect(mask(first)).toBe("");
      expect(track.style.getPropertyValue("--carousel-tail")).toBe("");
      expect(track.style.getPropertyValue("--carousel-media")).toBe("");
      unmount();
      media.matches = false;
      media.dispatchEvent(new Event("change"));
      expect(mask(second)).toBe("");
    } finally {
      width.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("retains a native action and announces the slide position", () => {
    const onClick = vi.fn();
    render(
      <Carousel layout="full-screen">
        <Carousel.Item label="Play" onClick={onClick}>
          Video
        </Carousel.Item>
      </Carousel>,
    );
    fireEvent.click(screen.getByRole("button", {name: /Play.*1.*1/}));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.queryByText("Show all")).toBeNull();
  });
});

it("links fixed-size masks to native scrolling and cancels them on reduced motion", () => {
  const media = Object.assign(new EventTarget(), {matches: false});
  vi.stubGlobal("matchMedia", () => media);
  const timeline = vi.fn(class {});
  vi.stubGlobal("ScrollTimeline", timeline);
  const cancel = vi.fn();
  const animate = vi.fn((frames: Keyframe[]) => ({cancel, frames}));
  const previous = Element.prototype.animate;
  Object.defineProperty(Element.prototype, "animate", {
    value: animate,
    configurable: true,
  });
  const width = vi
    .spyOn(Element.prototype, "clientWidth", "get")
    .mockReturnValue(400);
  try {
    render(<Carousel layout="centered-hero">{slides}</Carousel>);
    const track = screen.getByRole("list");
    expect(timeline).toHaveBeenCalledWith({source: track, axis: "inline"});
    expect(animate).toHaveBeenCalledTimes(9);
    expect(animate).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          transform: expect.stringContaining("translateX"),
          offset: expect.any(Number),
        }),
      ]),
      expect.objectContaining({timeline: expect.anything()}),
    );
    for (const [frames] of animate.mock.calls) {
      for (const frame of frames)
        expect(Object.keys(frame).sort()).toEqual(["offset", "transform"]);
    }
    expect(track.style.getPropertyValue("--carousel-stride")).toBe("296px");
    expect(track.style.getPropertyValue("--carousel-tail")).toBe("104px");
    fireEvent.scroll(track, {target: {scrollLeft: 100}});
    expect(track.querySelector("li > div")).not.toHaveAttribute("style");
    media.matches = true;
    media.dispatchEvent(new Event("change"));
    expect(cancel).toHaveBeenCalledTimes(9);
    expect(track.style.getPropertyValue("--carousel-media")).toBe("");
  } finally {
    width.mockRestore();
    if (previous)
      Object.defineProperty(Element.prototype, "animate", {value: previous});
    else Reflect.deleteProperty(Element.prototype, "animate");
    vi.unstubAllGlobals();
  }
});

it("reveals the fixed slot instead of scrolling to an offscreen transformed mask", () => {
  render(<Carousel layout="hero">{slides}</Carousel>);
  const links = screen.getAllByRole("link");
  const last = screen.getAllByRole("listitem").at(-1)!;
  last.scrollIntoView = vi.fn();
  const focus = vi.spyOn(links[2], "focus");
  fireEvent.keyDown(links[0], {key: "End"});
  expect(last.scrollIntoView).toHaveBeenCalledWith({
    block: "nearest",
    inline: "nearest",
    behavior: "instant",
  });
  expect(focus).toHaveBeenCalledWith({preventScroll: true});
  expect(links[2]).toHaveFocus();
});
