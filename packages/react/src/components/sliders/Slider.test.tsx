import {fireEvent, render, screen} from "@testing-library/react";
import {axe} from "jest-axe";
import {describe, expect, it, vi} from "vitest";
import {Slider} from "./Slider";
import {SliderDual} from "./SliderDual";

describe("Expressive sliders", () => {
  it("starts a centered slider at the midpoint and omits inset icons", () => {
    const onChange = vi.fn();
    render(
      <Slider
        centered
        icon="volume"
        min={-30}
        max={30}
        size="m"
        onChange={onChange}
      />,
    );
    const input = screen.getByRole("slider");
    expect(input).toHaveValue("0");
    expect(screen.queryByText("volume")).not.toBeInTheDocument();
    fireEvent.change(input, {target: {value: "-18"}});
    expect(onChange).toHaveBeenCalledWith(-18);
    expect(input).toHaveValue("-18");
  });

  it("shows discrete intermediate stops from the configured step", () => {
    const {container, rerender} = render(
      <Slider stops step={25} defaultValue={0} />,
    );
    expect(container.querySelectorAll("[data-stop]")).toHaveLength(3);
    rerender(<Slider step={25} defaultValue={0} />);
    expect(container.querySelectorAll("[data-stop]")).toHaveLength(0);
  });

  it("colors the stops on both sides of the midpoint and hides the selected mark", () => {
    const {container, rerender} = render(
      <Slider centered min={-1} max={1} step={0.25} stops value={-0.5} />,
    );
    const stop = (pct: number) =>
      container.querySelector(`[data-stop="${pct}"]`);
    expect(stop(25)).toBeNull();
    expect(stop(37.5)).toHaveClass("bg-on-primary");
    expect(stop(62.5)).toHaveClass("bg-on-secondary-container");
    rerender(
      <Slider centered min={-1} max={1} step={0.25} stops value={0.5} />,
    );
    expect(stop(37.5)).toHaveClass("bg-on-secondary-container");
    expect(stop(62.5)).toHaveClass("bg-on-primary");
    expect(stop(75)).toBeNull();
  });

  it("exposes vertical controls with accessible names", async () => {
    const {container} = render(
      <>
        <Slider vertical centered />
        <SliderDual vertical stops step={10} />
      </>,
    );
    const inputs = screen.getAllByRole("slider");
    for (const input of inputs)
      expect(input).toHaveAttribute("aria-orientation", "vertical");
    expect(inputs[1]).toHaveAccessibleName("Range slider minimum");
    expect(inputs[2]).toHaveAccessibleName("Range slider maximum");
    fireEvent.change(inputs[1], {target: {value: "100"}});
    expect(inputs[1]).toHaveValue("90");
    expect(await axe(container)).toHaveNoViolations();
  });
});

it("keeps the value visible throughout a native touch drag without requiring focus", () => {
  render(<Slider defaultValue={30} />);
  const input = screen.getByRole("slider");
  fireEvent.touchStart(input);
  fireEvent.change(input, {target: {value: "42"}});
  const label = screen.getByText("42").parentElement;
  expect(label).toHaveClass("opacity-100");
  expect(label).toHaveAttribute("aria-hidden", "true");
  expect(input).toHaveValue("42");
  fireEvent.touchEnd(input);
  expect(label).toHaveClass("opacity-0");
});

it("shows only the touched range value and clears it on cancellation", () => {
  render(<SliderDual vertical defaultValue={{min: 20, max: 80}} />);
  const handles = screen.getAllByRole("slider");
  const low = screen.getByText("20").parentElement;
  const high = screen.getByText("80").parentElement;
  fireEvent.touchStart(handles[0]);
  expect(low).toHaveClass("opacity-100");
  expect(high).toHaveClass("opacity-0");
  fireEvent.touchCancel(handles[0]);
  expect(low).toHaveClass("opacity-0");
  fireEvent.touchStart(handles[1]);
  expect(high).toHaveClass("opacity-100");
  expect(low).toHaveClass("opacity-0");
  fireEvent.touchEnd(handles[1]);
  expect(high).toHaveClass("opacity-0");
});

it("leaves the track tappable and splits the native ranges halfway between handles", () => {
  const {rerender} = render(
    <SliderDual min={-10} max={10} value={{min: -8, max: 0}} />,
  );
  const [lower, upper] = screen.getAllByRole("slider");
  expect(lower).not.toHaveClass("pointer-events-none");
  expect(upper).not.toHaveClass("pointer-events-none");
  expect(upper.style.getPropertyValue("--slider-midpoint")).toBe("30%");
  expect(upper).toHaveClass(
    "[clip-path:inset(0_0_0_var(--slider-midpoint))]",
    "rtl:[clip-path:inset(0_var(--slider-midpoint)_0_0)]",
  );
  rerender(<SliderDual vertical value={{min: 30, max: 90}} />);
  expect(upper.style.getPropertyValue("--slider-midpoint")).toBe("60%");
  expect(upper).toHaveClass("[clip-path:inset(0_0_var(--slider-midpoint)_0)]");
});

it.each([
  {
    index: 0,
    min: 0,
    low: 0.1,
    high: 0.3,
    step: 0.1,
    request: 0.5,
    expected: 0.2,
  },
  {
    index: 1,
    min: 0,
    low: 0.2,
    high: 0.6,
    step: 0.1,
    request: 0.1,
    expected: 0.3,
  },
  {
    index: 1,
    min: -1.05,
    low: -0.35,
    high: 0.15,
    step: 0.1,
    request: -0.55,
    expected: -0.25,
  },
  {
    index: 0,
    min: 0,
    low: 1e-7,
    high: 5e-7,
    step: 1e-7,
    request: 9e-7,
    expected: 4e-7,
  },
  {
    index: 0,
    min: 4,
    max: 4.00000000000001,
    low: 4,
    high: 4.000000000000004,
    step: 1e-15,
    request: 4.00000000000001,
    expected: 4.000000000000003,
  },
  {
    index: 0,
    min: 0,
    low: 0.1,
    high: 0.1 + 0.2,
    step: 0.1,
    request: 0.5,
    expected: 0.2,
  },
  {
    index: 0,
    min: 0,
    low: 0.1,
    high: 0.35,
    step: 0.1,
    request: 0.5,
    expected: 0.25,
  },
])(
  "keeps one decimal step between handles at $low and $high",
  ({index, min, max = 1, low, high, step, request, expected}) => {
    const onChange = vi.fn();
    render(
      <SliderDual
        min={min}
        max={max}
        step={step}
        defaultValue={{min: low, max: high}}
        onChange={onChange}
      />,
    );
    const handle = screen.getAllByRole("slider")[index];
    fireEvent.change(handle, {target: {value: String(request)}});
    expect(onChange).toHaveBeenCalledWith(
      index === 0 ? {min: expected, max: high} : {min: low, max: expected},
    );
    expect(handle).toHaveValue(String(expected));
  },
);
