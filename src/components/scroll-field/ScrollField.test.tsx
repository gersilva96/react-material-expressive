import {fireEvent, render, screen, waitFor} from "@testing-library/react";
import {axe} from "jest-axe";
import {describe, expect, it, vi} from "vitest";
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

  it("commits the centered value on scroll and silently re-centers a loop", async () => {
    const onChange = vi.fn();
    render(<ScrollField values={[1, 2, 3]} loop onChange={onChange} />);
    const field = screen.getByRole("spinbutton");
    expect(field.scrollTop).toBe(3 * 64);
    fireEvent.scroll(field, {target: {scrollTop: 2 * 64}});
    expect(onChange).toHaveBeenCalledWith(3);
    expect(field).toHaveAttribute("aria-valuenow", "3");
    await waitFor(() => expect(field.scrollTop).toBe(5 * 64));
    fireEvent.scroll(field);
    expect(onChange).toHaveBeenCalledOnce();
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
