import {fireEvent, render, screen} from "@testing-library/react";
import {axe} from "jest-axe";
import {describe, expect, it, vi} from "vitest";
import {TimePicker} from "./TimePicker";

describe("TimePicker a11y", () => {
  it("renders a dialog with the supporting line as its accessible name", () => {
    render(
      <TimePicker
        isVisible
        onClose={() => {}}
        value={{hours: 3, minutes: 0}}
      />,
    );
    expect(
      screen.getByRole("dialog", {name: "Select time"}),
    ).toBeInTheDocument();
  });

  it("exposes the dial as a slider with aria-valuenow and an aria-label", () => {
    render(
      <TimePicker
        isVisible
        onClose={() => {}}
        value={{hours: 3, minutes: 0}}
      />,
    );
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-label", "Hour");
    expect(slider).toHaveAttribute("aria-valuenow", "3");
  });

  it("steps aria-valuenow when ArrowDown is pressed on the slider", () => {
    render(
      <TimePicker
        isVisible
        onClose={() => {}}
        value={{hours: 3, minutes: 0}}
      />,
    );
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-valuenow", "3");
    fireEvent.keyDown(slider, {key: "ArrowDown"});
    expect(slider).toHaveAttribute("aria-valuenow", "4");
  });

  it("has no accessibility violations", async () => {
    const {container} = render(
      <TimePicker
        isVisible
        onClose={() => {}}
        value={{hours: 3, minutes: 0}}
      />,
    );
    expect(
      await axe(container, {
        rules: {"color-contrast": {enabled: false}},
      }),
    ).toHaveNoViolations();
  });
});

describe("Expressive time picker", () => {
  it("uses the 24-hour inner ring and advances to minutes with Enter", () => {
    render(
      <TimePicker
        isVisible
        onClose={() => {}}
        hourCycle={24}
        value={{hours: 23, minutes: 59}}
        orientation="horizontal"
      />,
    );
    const dial = screen.getByRole("slider", {name: "Hour"});
    expect(dial).toHaveAttribute("aria-valuenow", "23");
    expect(screen.queryByRole("radiogroup")).toBeNull();
    fireEvent.keyDown(dial, {key: "ArrowRight"});
    expect(dial).toHaveAttribute("aria-valuenow", "0");
    fireEvent.keyDown(dial, {key: "Enter"});
    expect(screen.getByRole("slider", {name: "Minute"})).toHaveAttribute(
      "aria-valuenow",
      "59",
    );
  });

  it.each([
    [229, 3],
    [188, 15],
    [27, 9],
    [68, 21],
  ])("selects the correct ring for dial x = %d", (x, hours) => {
    const onConfirm = vi.fn();
    render(
      <TimePicker
        isVisible
        hourCycle={24}
        onClose={() => {}}
        onConfirm={onConfirm}
      />,
    );
    const dial = screen.getByRole("slider");
    dial.getBoundingClientRect = () => new DOMRect(0, 0, 256, 256);
    dial.setPointerCapture = vi.fn();
    fireEvent.pointerDown(dial, {
      pointerId: 1,
      clientX: x,
      clientY: 128,
      button: 0,
    });
    expect(dial).toHaveAttribute("aria-valuenow", String(hours));
    fireEvent.pointerUp(dial, {pointerId: 1, button: 0});
    expect(dial).toHaveAccessibleName("Minute");
    fireEvent.click(screen.getByRole("button", {name: "OK"}));
    expect(onConfirm).toHaveBeenCalledWith({hours, minutes: 0});
  });

  it("focuses the hour field first and uses translated group names", () => {
    render(
      <TimePicker
        isVisible
        variant="scroll"
        labels={{
          supporting: <span>Hora de inicio</span>,
          hour: "Hora",
          am: "a. m.",
          pm: "p. m.",
        }}
        onClose={() => {}}
      />,
    );
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Hora de inicio");
    expect(screen.getByRole("spinbutton", {name: "Hora"})).toHaveFocus();
    expect(screen.getByRole("radiogroup")).toHaveAccessibleName(
      "a. m. / p. m.",
    );
  });

  it("keeps disabled inline controls out of the tab order", () => {
    render(<TimePicker.Inline disabled />);
    expect(screen.getByRole("spinbutton", {name: "Minute"})).toHaveAttribute(
      "tabindex",
      "-1",
    );
    expect(screen.getByRole("radio", {name: "PM"})).toBeDisabled();
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("allows inline scroll edits and AM/PM selection with a shared input toggle", () => {
    const change = vi.fn();
    render(
      <TimePicker.Inline
        defaultValue={{hours: 0, minutes: 59}}
        onChange={change}
      />,
    );
    const minutes = screen.getByRole("spinbutton", {name: "Minute"});
    fireEvent.keyDown(minutes, {key: "ArrowDown"});
    expect(change).toHaveBeenLastCalledWith({hours: 0, minutes: 0});
    fireEvent.click(screen.getByRole("radio", {name: "PM"}));
    expect(change).toHaveBeenLastCalledWith({hours: 12, minutes: 0});
    fireEvent.click(
      screen.getByRole("button", {name: "Switch to keyboard input"}),
    );
    expect(screen.getByRole("textbox", {name: "Minute"})).toHaveValue("00");
    fireEvent.click(screen.getByRole("button", {name: "Switch to scroll"}));
    expect(screen.getByRole("spinbutton", {name: "Hour"})).toHaveFocus();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("rejects invalid direct input, then confirms only the corrected draft", () => {
    const confirm = vi.fn(),
      close = vi.fn();
    render(
      <TimePicker
        isVisible
        variant="scroll"
        hourCycle={24}
        onConfirm={confirm}
        onClose={close}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", {name: "Switch to keyboard input"}),
    );
    const hour = screen.getByRole("textbox", {name: "Hour"});
    fireEvent.change(hour, {target: {value: "24"}});
    expect(hour).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("button", {name: "OK"})).toBeDisabled();
    fireEvent.change(hour, {target: {value: "23"}});
    expect(confirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", {name: "OK"}));
    expect(confirm).toHaveBeenCalledWith({hours: 23, minutes: 0});
    expect(close).toHaveBeenCalledOnce();
  });

  it("supports direct keyboard entry in a controlled 24-hour inline picker", () => {
    const change = vi.fn();
    render(
      <TimePicker.Inline
        hourCycle={24}
        variant="input"
        value={{hours: 8, minutes: 30}}
        onChange={change}
      />,
    );
    const hour = screen.getByRole("textbox", {name: "Hour"});
    fireEvent.change(hour, {target: {value: "1e1"}});
    expect(change).not.toHaveBeenCalled();
    fireEvent.change(hour, {target: {value: "18"}});
    expect(change).toHaveBeenCalledWith({hours: 18, minutes: 30});
    fireEvent.keyDown(hour, {key: "Enter"});
    expect(screen.getByRole("textbox", {name: "Minute"})).toHaveFocus();
    fireEvent.blur(hour);
    expect(hour).toHaveValue("08");
  });

  it("keeps the minute wheel position while the hour wheel loops repeatedly", () => {
    const change = vi.fn();
    render(
      <TimePicker.Inline
        defaultValue={{hours: 4, minutes: 15}}
        onChange={change}
      />,
    );
    const hour = screen.getByRole("spinbutton", {name: "Hour"});
    const minute = screen.getByRole("spinbutton", {name: "Minute"});
    const minuteTop = minute.scrollTop;
    const origin = hour.scrollTop;
    fireEvent.scroll(hour, {target: {scrollTop: origin + 25 * 64}});
    expect(change).toHaveBeenCalledWith({hours: 5, minutes: 15});
    expect(minute.scrollTop).toBe(minuteTop);
    fireEvent(hour, new Event("scrollend"));
    expect(hour.scrollTop).toBe(origin + 64);
    expect(change).toHaveBeenCalledOnce();
  });

  it("does not commit canceled edits", () => {
    const confirm = vi.fn(),
      close = vi.fn();
    render(
      <TimePicker
        isVisible
        variant="input"
        onConfirm={confirm}
        onClose={close}
      />,
    );
    fireEvent.change(screen.getByRole("textbox", {name: "Hour"}), {
      target: {value: "11"},
    });
    fireEvent.click(screen.getByRole("button", {name: "Cancel"}));
    expect(confirm).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledOnce();
  });
});

it.each(["scroll", "input"] as const)(
  "reserves the full toggle target inside the inline %s row",
  (variant) => {
    render(<TimePicker.Inline variant={variant} hourCycle={12} />);
    const toggle = screen.getByRole("button", {name: /Switch to/});
    expect(toggle.parentElement).toHaveClass("size-12", "shrink-0");
    expect(toggle.parentElement?.parentElement).toHaveClass(
      "flex-wrap",
      "gap-x-1",
    );
    fireEvent.click(toggle);
    expect(
      screen.getByRole(variant === "scroll" ? "textbox" : "spinbutton", {
        name: "Hour",
      }),
    ).toHaveFocus();
  },
);
