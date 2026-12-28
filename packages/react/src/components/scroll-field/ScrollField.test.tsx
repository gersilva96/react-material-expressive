import {act, fireEvent, render, screen} from "@testing-library/react";
import {axe} from "jest-axe";
import {describe, expect, it, vi} from "vitest";
import {Wheel} from "./_Field";
import {ScrollField} from "./ScrollField";

describe("ScrollField", () => {
  it("steps through the supplied values and stops at finite boundaries", () => {
    const onChange = vi.fn();
    render(
      <ScrollField
        values={[5, 10, 15]}
        labels={{label: "Weight"}}
        onChange={onChange}
      />,
    );
    const field = screen.getByRole("spinbutton", {name: "Weight"});
    fireEvent.keyDown(field, {key: "ArrowUp"});
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(field, {key: "ArrowDown"});
    expect(field).toHaveAttribute("aria-valuetext", "10");
    fireEvent.keyDown(field, {key: "End"});
    fireEvent.keyDown(field, {key: "ArrowDown"});
    expect(onChange.mock.calls).toEqual([[10], [15]]);
  });

  it("wraps without changing a controlled selection", () => {
    const select = vi.fn();
    render(
      <ScrollField
        loop
        value="Mon"
        values={["Mon", "Tue", "Wed"]}
        onChange={select}
      />,
    );
    const field = screen.getByRole("spinbutton");
    fireEvent.keyDown(field, {key: "ArrowUp"});
    expect(select).toHaveBeenCalledWith("Wed");
    expect(field).toHaveAttribute("aria-valuetext", "Mon");
  });

  it("allows tapping adjacent values and editing text with validation", () => {
    render(<ScrollField values={[5, 10, 15]} />);
    fireEvent.click(screen.getByText("10"));
    expect(screen.getByRole("spinbutton")).toHaveAttribute(
      "aria-valuetext",
      "10",
    );
    fireEvent.keyDown(screen.getByRole("spinbutton"), {key: "Enter"});
    const input = screen.getByRole("textbox");
    expect(input).toHaveFocus();
    fireEvent.change(input, {target: {value: "88"}});
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toBeVisible();
    fireEvent.change(input, {target: {value: "15"}});
    fireEvent.keyDown(input, {key: "Enter"});
    expect(screen.getByRole("spinbutton")).toHaveAttribute(
      "aria-valuetext",
      "15",
    );
  });

  it("autocompletes string options and returns focus to the field", () => {
    render(<ScrollField values={["May", "June", "July"]} />);
    fireEvent.click(
      screen.getByRole("button", {name: "Switch to keyboard input"}),
    );
    const input = screen.getByRole("textbox");
    fireEvent.change(input, {target: {value: "j"}});
    expect(input).toHaveValue("June");
    fireEvent.click(screen.getByRole("button", {name: "Switch to scroll"}));
    expect(screen.getByRole("spinbutton")).toHaveFocus();
    expect(screen.getByRole("spinbutton")).toHaveAttribute(
      "aria-valuetext",
      "June",
    );
  });

  it("does not change disabled values", () => {
    const onChange = vi.fn();
    render(<ScrollField disabled values={[1, 2]} onChange={onChange} />);
    fireEvent.click(screen.getByText("2"));
    fireEvent.keyDown(screen.getByRole("spinbutton"), {key: "ArrowDown"});
    expect(screen.getByRole("button")).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("offers several complete turns in a short loop before a silent re-center", () => {
    const onChange = vi.fn();
    render(<ScrollField values={[1, 2, 3]} loop onChange={onChange} />);
    const field = screen.getByRole("spinbutton");
    const origin = field.scrollTop;
    expect(origin).toBeGreaterThan(15 * 64);
    fireEvent.scroll(field, {target: {scrollTop: origin - 13 * 64}});
    expect(onChange).toHaveBeenCalledWith(3);
    expect(field).toHaveAttribute("aria-valuenow", "3");
    expect(field.scrollTop).toBe(origin - 13 * 64);
    fireEvent(field, new Event("scrollend"));
    expect(field.scrollTop).toBe(origin + 2 * 64);
    fireEvent.scroll(field);
    expect(onChange).toHaveBeenCalledOnce();
  });

  it("does not interrupt a slow gesture or repeat onChange within a row", () => {
    vi.useFakeTimers();
    try {
      const change = vi.fn();
      render(<ScrollField loop values={[1, 2, 3, 4]} onChange={change} />);
      const field = screen.getByRole("spinbutton");
      const origin = field.scrollTop;
      for (const offset of [40, 45, 50, 55]) {
        fireEvent.scroll(field, {target: {scrollTop: origin + offset}});
        act(() => vi.advanceTimersByTime(75));
        expect(field.scrollTop).toBe(origin + offset);
      }
      expect(change).toHaveBeenCalledOnce();
      expect(change).toHaveBeenCalledWith(2);
      fireEvent(field, new Event("scrollend"));
      expect(field.scrollTop).toBe(origin + 64);
    } finally {
      vi.useRealTimers();
    }
  });

  it("preserves a partial gesture across parent renders until native scrollend", () => {
    vi.useFakeTimers();
    try {
      const {rerender} = render(<ScrollField values={[1, 2, 3]} loop />);
      const field = screen.getByRole("spinbutton");
      Object.defineProperty(field, "onscrollend", {
        value: null,
        configurable: true,
      });
      const origin = field.scrollTop;
      fireEvent.scroll(field, {target: {scrollTop: origin + 20}});
      rerender(<ScrollField values={[1, 2, 3]} loop />);
      act(() => vi.advanceTimersByTime(500));
      expect(field.scrollTop).toBe(origin + 20);
      fireEvent(field, new Event("scrollend"));
      expect(field.scrollTop).toBe(origin);
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps adjacent options available at the physical end of an extended loop", () => {
    const onChange = vi.fn();
    render(
      <ScrollField
        loop
        values={[1, 2, 3]}
        defaultValue={2}
        onChange={onChange}
      />,
    );
    const field = screen.getByRole("spinbutton");
    const origin = field.scrollTop;
    fireEvent.scroll(field, {target: {scrollTop: 0}});
    expect(field.scrollTop).toBe(origin - 64);
    expect(onChange).toHaveBeenCalledWith(1);
    fireEvent.scroll(field, {target: {scrollTop: field.scrollTop - 64}});
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(field.querySelectorAll("[data-active]")).toHaveLength(1);
  });

  it("interpolates adjacent labels between snap positions without changing the value early", () => {
    const change = vi.fn();
    render(<ScrollField values={[1, 2, 3]} onChange={change} />);
    const field = screen.getByRole("spinbutton");
    fireEvent.scroll(field, {target: {scrollTop: 16}});
    const first = Number(
      screen.getByText("1").style.getPropertyValue("--wheel-scale"),
    );
    const second = Number(
      screen.getByText("2").style.getPropertyValue("--wheel-scale"),
    );
    expect(first).toBeLessThan(1);
    expect(first).toBeGreaterThan(second);
    expect(second).toBeGreaterThan(45 / 57);
    expect(change).not.toHaveBeenCalled();
  });

  it("does not rebuild a stable option list while stepping", () => {
    const items = [1, 2, 3];
    const format = vi.fn(String);
    const {rerender} = render(
      <Wheel
        values={items}
        value={1}
        format={format}
        label="Step"
        className=""
        onChange={() => {}}
        onEdit={() => {}}
      />,
    );
    format.mockClear();
    rerender(
      <Wheel
        values={items}
        value={2}
        format={format}
        label="Step"
        className=""
        onChange={() => {}}
        onEdit={() => {}}
      />,
    );
    expect(format).toHaveBeenCalledOnce();
  });

  it("handles empty and changing lists", () => {
    const {rerender} = render(<ScrollField values={[]} />);
    expect(screen.queryByRole("spinbutton")).toBeNull();
    rerender(<ScrollField values={[2, 4]} />);
    fireEvent.keyDown(screen.getByRole("spinbutton"), {key: "ArrowDown"});
    expect(screen.getByRole("spinbutton")).toHaveAttribute(
      "aria-valuenow",
      "4",
    );
    rerender(<ScrollField values={[2]} />);
    expect(screen.getByRole("spinbutton")).toHaveAttribute(
      "aria-valuenow",
      "2",
    );
  });

  it("has accessible spinbutton and toggle semantics", async () => {
    const {container} = render(<ScrollField values={[1, 2, 3]} />);
    expect(
      await axe(container, {rules: {"color-contrast": {enabled: false}}}),
    ).toHaveNoViolations();
  });
});
