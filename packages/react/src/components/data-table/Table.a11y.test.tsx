import {act, fireEvent, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {axe} from "jest-axe";
import {createRef} from "react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {Table} from "./Table";

describe("Table keyboard scrolling", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("adds a named tab stop only while the table overflows", async () => {
    const user = userEvent.setup();
    const observe = vi.fn();
    const disconnect = vi.fn();
    let measure: () => void = () => {};
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          measure = callback;
        }
        observe = observe;
        disconnect = disconnect;
      },
    );

    const ref = createRef<HTMLTableElement>();
    const {container, unmount} = render(
      <>
        <Table ref={ref} aria-label="Projects" wrapperClassName="max-w-sm">
          <Table.Body>
            <Table.Row>
              <Table.Cell>
                <a href="/project">Details</a>
              </Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
        <button>Next</button>
      </>,
    );
    const table = screen.getByRole("table", {name: "Projects"});
    const wrapper = table.parentElement!;
    const link = screen.getByRole("link");
    expect(ref.current).toBe(table);
    expect(wrapper).toHaveClass("max-w-sm");
    expect(wrapper).not.toHaveAttribute("tabindex");
    expect(wrapper).not.toHaveAttribute("role");
    await user.tab();
    expect(link).toHaveFocus();

    let width = 390;
    Object.defineProperties(wrapper, {
      clientWidth: {get: () => width},
      scrollWidth: {value: 600},
    });
    act(() => measure());
    expect(screen.getByRole("group", {name: "Scrollable table"})).toBe(wrapper);
    expect(observe).toHaveBeenCalledWith(wrapper);
    expect(observe).toHaveBeenCalledWith(table);
    expect(link).toHaveFocus();
    await user.tab({shift: true});
    expect(wrapper).toHaveFocus();
    await user.tab();
    expect(link).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();

    width = 600;
    act(() => measure());
    expect(wrapper).not.toHaveAttribute("tabindex");
    expect(wrapper).not.toHaveAttribute("aria-label");
    expect(wrapper).not.toHaveAttribute("role");
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it("updates the tab stop for static cell content without ResizeObserver", async () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const projects = (text: string) => (
      <Table>
        <Table.Body>
          <Table.Row>
            <Table.Cell>{text}</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    );
    const {container, rerender} = render(projects("Short"));
    const area = screen.getByRole("table").parentElement!;
    // jsdom does not lay out cells or load the precompiled stylesheet.
    area.style.overflowX = "auto";
    Object.defineProperties(area, {
      clientWidth: {value: 390},
      scrollWidth: {get: () => (area.textContent === "Short" ? 390 : 600)},
    });
    rerender(projects("A project with a very long title"));
    expect(area).toHaveAttribute("tabindex", "0");
    const results = await axe(container);
    expect(results.passes.map((rule) => rule.id)).toContain(
      "scrollable-region-focusable",
    );
    expect(results).toHaveNoViolations();

    rerender(projects("Short"));
    expect(area).not.toHaveAttribute("tabindex");
  });

  it("supports localized names and vertical scrolling without ResizeObserver", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    render(
      <Table labels={{scrollArea: "Tabla desplazable"}}>
        <caption>Proyectos</caption>
      </Table>,
    );
    const table = screen.getByRole("table", {name: "Proyectos"});
    const wrapper = table.parentElement!;
    Object.defineProperty(wrapper, "scrollHeight", {value: 480});
    fireEvent.resize(window);
    expect(wrapper).toHaveAttribute("tabindex", "0");
    expect(wrapper).toHaveAccessibleName("Tabla desplazable");
    expect(table).not.toHaveAttribute("labels");
  });
});
