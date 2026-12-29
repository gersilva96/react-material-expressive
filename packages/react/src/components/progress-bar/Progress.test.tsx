import {act, render, screen} from "@testing-library/react";
import {renderToString} from "react-dom/server";
import {readFileSync} from "node:fs";
import {describe, it, expect, vi} from "vitest";
import {Progress} from "./Progress";

describe("Wavy linear progress caps", () => {
  it.each([2, 4, 8, 13])(
    "draws the active segment as a rounded SVG dash at %ipx",
    (thickness) => {
      const {container, rerender} = render(
        <Progress value={37} wavy thickness={thickness} />,
      );
      const path = container.querySelector("path")!;
      expect(path).toHaveAttribute("stroke-linecap", "round");
      expect(path).toHaveAttribute("pathLength");
      expect(path.closest(".overflow-hidden")).toBeNull();
      expect(path.style.getPropertyValue("--md-wave-end")).toBe("0.37");
      expect(screen.getByRole("progressbar")).toHaveStyle({
        height: thickness + 6 + "px",
      });
      rerender(<Progress value={-4} wavy thickness={thickness} />);
      expect(path.style.getPropertyValue("--md-wave-end")).toBe("0");
      rerender(<Progress value={102} wavy thickness={thickness} />);
      expect(path.style.getPropertyValue("--md-wave-end")).toBe("1");
    },
  );

  it("keeps both animated paths round, including bars wider than 2460px", () => {
    let resize: () => void = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: () => void) {
          resize = cb;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    try {
      const {container, unmount} = render(
        <Progress indeterminate wavy thickness={8} />,
      );
      expect(screen.getByRole("progressbar")).not.toHaveAttribute(
        "aria-valuenow",
      );
      const svg = container.querySelector("svg")!;
      Object.defineProperty(svg, "clientWidth", {value: 3200});
      act(() => resize());
      const paths = svg.querySelectorAll("path");
      expect(paths).toHaveLength(2);
      for (const path of paths) {
        expect(path).toHaveAttribute("stroke-linecap", "round");
        expect(Number(path.getAttribute("pathLength"))).toBeGreaterThanOrEqual(
          3240,
        );
        expect(path.closest(".overflow-hidden")).toBeNull();
      }
      unmount();
      expect(disconnect).toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("animates the dash endpoints instead of cutting the path with a rectangle", () => {
    const css = readFileSync(
      new URL(import.meta.resolve("@material-expressive/core/styles.css")),
      "utf8",
    );
    const wave = css.match(/\.waveSeg\s*\{([^}]+)\}/)?.[1];
    expect(wave).toContain("stroke-dasharray");
    expect(wave).toContain("stroke-dashoffset");
    const keyframes = css.slice(
      css.indexOf("@keyframes wave-seg-primary"),
      css.indexOf("/* Segmented button checkmark"),
    );
    expect(keyframes).toContain("--md-wave-start");
    expect(keyframes).toContain("--md-wave-end");
    expect(keyframes).not.toContain("clip-path");
  });

  it("supports server rendering and leaves flat bars alone", () => {
    expect(renderToString(<Progress wavy value={25} />)).toContain(
      'stroke-linecap="round"',
    );
    expect(renderToString(<Progress indeterminate />)).not.toContain("<svg");
  });
});
