import {useState} from "react";
import {fireEvent, render, screen, within} from "@testing-library/react";
import {userEvent} from "@testing-library/user-event";
import {axe} from "jest-axe";
import {describe, expect, it, vi} from "vitest";
import {DateRangePicker} from "./DateRangePicker";
import {DatePicker} from "./DatePicker";

describe("DatePicker a11y", () => {
  it("renders the dialog with day buttons", async () => {
    render(<DatePicker isVisible onClose={() => {}} />);
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    // Smoke: month grid renders selectable day buttons (e.g. the 15th).
    expect(screen.getByRole("button", {name: /15/})).toBeInTheDocument();
  });

  it("names the dialog by its supporting line", async () => {
    render(<DatePicker isVisible onClose={() => {}} />);
    const dialog = await screen.findByRole("dialog", {
      name: /select date/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAccessibleName();
  });

  it("exposes weekday headers and one tabbable day", () => {
    render(<DatePicker isVisible onClose={() => {}} />);
    const grid = screen.getByRole("grid");
    expect(within(grid).getAllByRole("columnheader")).toHaveLength(7);
    expect(
      within(grid)
        .getAllByRole("button")
        .filter((button) => button.tabIndex === 0),
    ).toHaveLength(1);
  });

  it("has no accessibility violations", async () => {
    const {container} = render(<DatePicker isVisible onClose={() => {}} />);
    await screen.findByRole("dialog");
    expect(
      await axe(container, {
        rules: {"color-contrast": {enabled: false}},
      }),
    ).toHaveNoViolations();
  });
});

describe("DatePicker error state", () => {
  it("blocks a stale controlled date on submit until the text is corrected", async () => {
    const user = userEvent.setup();
    const save = vi.fn();
    function Form() {
      const [date, setDate] = useState<Date | null>(new Date(2025, 11, 31));
      return (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save(date);
          }}>
          <DatePicker.Docked
            locale="es-AR"
            labels={{invalidDate: "Fecha inválida"}}
            value={date}
            onChange={setDate}
          />
          <button type="submit">Guardar</button>
        </form>
      );
    }
    render(<Form />);
    const field = screen.getByRole<HTMLInputElement>("textbox");
    const submit = screen.getByRole("button", {name: "Guardar"});
    const form = field.form!;
    expect(form.checkValidity()).toBe(true);

    await user.clear(field);
    await user.type(field, "31/02/2026");
    await user.tab();
    expect(field).toHaveValue("31/02/2026");
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(form.checkValidity()).toBe(false);
    expect(field.validationMessage).toBe("Fecha inválida");
    await user.click(submit);
    expect(save).not.toHaveBeenCalled();

    await user.clear(field);
    await user.type(field, "28/02/2026");
    await user.tab();
    expect(field.validationMessage).toBe("");
    expect(form.checkValidity()).toBe(true);
    await user.click(submit);
    expect(save).toHaveBeenCalledExactlyOnceWith(new Date(2026, 1, 28));
  });

  it("rejects out-of-bounds text while editing and clears validity on empty input", () => {
    const change = vi.fn();
    render(
      <DatePicker.Docked
        locale="es-AR"
        labels={{invalidDate: ""}}
        min={new Date(2026, 0, 1)}
        onChange={change}
      />,
    );
    const field = screen.getByRole<HTMLInputElement>("textbox");
    fireEvent.change(field, {target: {value: "31/12/2025"}});
    expect(field.checkValidity()).toBe(false);
    expect(field).not.toHaveAttribute("aria-invalid");
    fireEvent.keyDown(field, {key: "Enter"});
    expect(field.validity.customError).toBe(true);
    expect(field.validationMessage).toBe("Enter a valid date");
    expect(change).not.toHaveBeenCalled();
    fireEvent.change(field, {target: {value: ""}});
    fireEvent.blur(field);
    expect(field.checkValidity()).toBe(true);
    expect(change).toHaveBeenCalledExactlyOnceWith(null);
  });

  it("marks the docked field invalid and exposes the error message", () => {
    render(<DatePicker.Docked error errorText="Required" />);
    const field = screen.getByLabelText("Date");
    expect(field).toHaveAttribute("aria-invalid", "true");
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Required");
    expect(field.getAttribute("aria-describedby")!.split(" ")).toContain(
      alert.id,
    );
  });

  it("shows docked supporting text when not in error", () => {
    render(<DatePicker.Docked supportingText="MM/DD/YYYY" />);
    expect(screen.getByText("MM/DD/YYYY")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("colors the trailing calendar icon in error", () => {
    render(<DatePicker.Docked error errorText="Required" />);
    const openBtn = screen.getByRole("button", {name: "Open calendar"});
    expect(openBtn).toHaveClass("text-error");
    expect(openBtn).not.toHaveClass("text-on-surface-variant");
  });

  it("keeps the calendar icon neutral when not in error", () => {
    render(<DatePicker.Docked />);
    expect(screen.getByRole("button", {name: "Open calendar"})).toHaveClass(
      "text-on-surface-variant",
    );
  });
});

describe("Calendar navigation", () => {
  const selected = new Date(2024, 0, 31);
  const active = () =>
    screen
      .getByRole("grid")
      .querySelector<HTMLButtonElement>('button[tabindex="0"]')!;
  it("crosses months, clamps leap days and leaves the original selection uncommitted", () => {
    const confirm = vi.fn();
    render(
      <DatePicker
        isVisible
        locale="en-US"
        value={selected}
        onClose={() => {}}
        onConfirm={confirm}
      />,
    );
    fireEvent.keyDown(active(), {key: "PageDown"});
    expect(active()).toHaveFocus();
    expect(active()).toHaveAccessibleName(/February 29, 2024/);
    fireEvent.keyDown(active(), {key: "PageDown", shiftKey: true});
    expect(active()).toHaveAccessibleName(/February 28, 2025/);
    fireEvent.keyDown(active(), {key: "ArrowRight"});
    expect(active()).toHaveAccessibleName(/March 1, 2025/);
    fireEvent.keyDown(active(), {key: "ArrowDown"});
    expect(active()).toHaveAccessibleName(/March 8, 2025/);
    fireEvent.keyDown(active(), {key: "End"});
    expect(active()).toHaveAccessibleName(/March 31, 2025/);
    fireEvent.keyDown(active(), {key: "Home"});
    fireEvent.click(active());
    expect(confirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", {name: "OK"}));
    expect(confirm).toHaveBeenCalledWith(new Date(2025, 2, 1));
  });

  it("supports shortcuts to the year and month grids", () => {
    render(
      <DatePicker
        isVisible
        locale="en-US"
        value={selected}
        onClose={() => {}}
      />,
    );
    fireEvent.keyDown(active(), {key: "Y", shiftKey: true});
    expect(active()).toHaveTextContent("2024");
    fireEvent.keyDown(active(), {key: "ArrowDown"});
    fireEvent.click(active());
    expect(active()).toHaveAccessibleName(/January 31, 2027/);
    fireEvent.keyDown(active(), {key: "M", shiftKey: true});
    fireEvent.keyDown(active(), {key: "ArrowRight"});
    fireEvent.click(active());
    expect(active()).toHaveAccessibleName(/February 28, 2027/);
    expect(active()).toHaveFocus();
  });

  it("respects bounds, closes the docked popup on Escape and restores the trigger", () => {
    render(
      <DatePicker.Docked locale="en-US" value={selected} max={selected} />,
    );
    const open = screen.getByRole("button", {name: "Open calendar"});
    fireEvent.click(open);
    expect(active()).toHaveFocus();
    fireEvent.keyDown(active(), {key: "ArrowRight"});
    expect(active()).toHaveAccessibleName(/January 31, 2024/);
    fireEvent.keyDown(active(), {key: "Escape"});
    expect(open).toHaveFocus();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("supports direct docked input in locale order and rejects calendar overflow", () => {
    const change = vi.fn();
    render(<DatePicker.Docked locale="es-AR" onChange={change} />);
    const field = screen.getByRole<HTMLInputElement>("textbox");
    fireEvent.change(field, {target: {value: "31.02.2026"}});
    fireEvent.blur(field);
    expect(change).not.toHaveBeenCalled();
    expect(field).toBeInvalid();
    fireEvent.change(field, {target: {value: "20 03 2026"}});
    fireEvent.keyDown(field, {key: "Enter"});
    expect(change).toHaveBeenCalledWith(new Date(2026, 2, 20));
    expect(field.checkValidity()).toBe(true);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("clears invalid docked text when selecting a date from the calendar", () => {
    render(<DatePicker.Docked locale="en-US" value={selected} />);
    const field = screen.getByRole<HTMLInputElement>("textbox");
    fireEvent.change(field, {target: {value: "not a date"}});
    fireEvent.blur(field);
    expect(field.validity.customError).toBe(true);
    fireEvent.click(screen.getByRole("button", {name: "Open calendar"}));
    expect(field.checkValidity()).toBe(true);
    fireEvent.click(active());
    expect(field).toHaveValue("1/31/2024");
    expect(field).not.toBeInvalid();
  });

  it("prevents invalid dates in modal text entry", () => {
    const onConfirm = vi.fn();
    render(
      <DatePicker
        isVisible
        input
        locale="en-US"
        max={selected}
        onClose={() => {}}
        onConfirm={onConfirm}
      />,
    );
    const field = screen.getByRole("textbox");
    fireEvent.change(field, {target: {value: "2/1/2024"}});
    expect(screen.getByRole("button", {name: "OK"})).toBeDisabled();
    fireEvent.change(field, {target: {value: "1/31/2024"}});
    fireEvent.click(screen.getByRole("button", {name: "OK"}));
    expect(onConfirm).toHaveBeenCalledWith(selected);
  });

  it("validates typed ranges and preserves valid drafts when switching to calendar", () => {
    const confirm = vi.fn();
    render(
      <DateRangePicker
        isVisible
        locale="en-US"
        input
        min={new Date(2026, 0, 1)}
        onClose={() => {}}
        onConfirm={confirm}
      />,
    );
    const start = screen.getByRole("textbox", {name: "Start"});
    const end = screen.getByRole("textbox", {name: "End"});
    const ok = screen.getByRole("button", {name: "OK"});
    fireEvent.change(start, {target: {value: "12/31/2025"}});
    expect(start).toBeInvalid();
    fireEvent.change(start, {target: {value: "2026-03-17"}});
    fireEvent.change(end, {target: {value: "3/15/2026"}});
    expect(end).toBeInvalid();
    expect(ok).toBeDisabled();
    fireEvent.change(end, {target: {value: "3-19-2026"}});
    fireEvent.click(screen.getByRole("button", {name: "Switch to calendar"}));
    expect(active()).toHaveAccessibleName(/March 17, 2026/);
    fireEvent.click(ok);
    expect(confirm).toHaveBeenCalledWith([
      new Date(2026, 2, 17),
      new Date(2026, 2, 19),
    ]);
  });
});

describe("Full-screen date ranges", () => {
  const jan31 = new Date(2026, 0, 31);
  it("limits rendered months, keeps a single Tab stop, and saves across months", () => {
    const confirm = vi.fn();
    render(
      <DateRangePicker
        isVisible
        fullScreen
        locale="en-US"
        value={[jan31, null]}
        onClose={() => {}}
        onConfirm={confirm}
      />,
    );
    const grid = screen.getByRole("grid");
    expect(screen.getByRole("dialog")).toHaveClass("h-full");
    expect(within(grid).getAllByRole("rowgroup")).toHaveLength(7);
    expect(grid.querySelectorAll('button[tabindex="0"]')).toHaveLength(1);
    fireEvent.keyDown(grid.querySelector('button[tabindex="0"]')!, {
      key: "ArrowRight",
    });
    const next = screen.getByRole("button", {name: /February 1, 2026/});
    expect(next).toHaveFocus();
    fireEvent.click(next);
    fireEvent.click(screen.getByRole("button", {name: "Save"}));
    expect(confirm).toHaveBeenCalledWith([jan31, new Date(2026, 1, 1)]);
  });
  it("respects inclusive limits, labels both actions and discards drafts on close", async () => {
    const close = vi.fn(),
      confirm = vi.fn();
    const {container} = render(
      <DateRangePicker
        isVisible
        fullScreen
        locale="en-US"
        min={jan31}
        max={new Date(2026, 1, 1)}
        labels={{close: "Cerrar", save: "Guardar"}}
        onClose={close}
        onConfirm={confirm}
      />,
    );
    expect(screen.getAllByRole("rowgroup")).toHaveLength(2);
    expect(
      screen.getByRole("button", {name: /January 30, 2026/}),
    ).toBeDisabled();
    expect(screen.getByRole("button", {name: "Guardar"})).toBeDisabled();
    expect(
      await axe(container, {rules: {"color-contrast": {enabled: false}}}),
    ).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", {name: "Cerrar"}));
    expect(close).toHaveBeenCalledOnce();
    expect(confirm).not.toHaveBeenCalled();
  });
  it("re-centers the month window during vertical scrolling", () => {
    render(
      <DateRangePicker
        isVisible
        fullScreen
        locale="en-US"
        value={[jan31, null]}
        onClose={() => {}}
      />,
    );
    const grid = screen.getByRole("grid");
    Object.defineProperty(
      grid.querySelector('[role="rowgroup"]'),
      "offsetHeight",
      {value: 336},
    );
    fireEvent.scroll(grid, {target: {scrollTop: 4 * 336}});
    expect(grid.querySelector('button[tabindex="0"]')).toHaveAccessibleName(
      /February 28, 2026/,
    );
    expect(screen.getAllByRole("rowgroup")).toHaveLength(7);
  });
});
