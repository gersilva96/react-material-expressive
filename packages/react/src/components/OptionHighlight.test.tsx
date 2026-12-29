import {fireEvent, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {describe, expect, it, vi} from "vitest";
import {ComboboxFilled} from "./combobox/ComboboxFilled";
import {ComboboxOutlined} from "./combobox/ComboboxOutlined";
import {SelectFilled} from "./select/SelectFilled";
import {SelectOutlined} from "./select/SelectOutlined";

const options = [{value: "A"}, {value: "B"}, {value: "C"}];

describe.each([
  ["SelectFilled", SelectFilled],
  ["SelectOutlined", SelectOutlined],
  ["ComboboxFilled", ComboboxFilled],
  ["ComboboxOutlined", ComboboxOutlined],
] as const)("%s active option", (_, Control) => {
  function openLast() {
    const onChange = vi.fn();
    const {rerender} = render(
      <Control options={options} onChange={onChange} />,
    );
    const field = screen.getByRole("combobox");
    fireEvent.keyDown(field, {key: "ArrowDown"});
    fireEvent.keyDown(field, {key: "End"});
    expect(field).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", {name: "C"}).id,
    );
    const update = (next: {value: string; disabled?: boolean}[]) =>
      rerender(<Control options={next} onChange={onChange} />);
    return {field, update, onChange};
  }

  it("drops a removed highlight without committing a replacement", () => {
    const {field, update, onChange} = openLast();
    update(options.slice(0, 1));
    expect(field).not.toHaveAttribute("aria-activedescendant");
    update(options);
    fireEvent.keyDown(field, {key: "Enter"});
    expect(onChange).not.toHaveBeenCalled();
  });

  it("clears a disabled highlight", () => {
    const {field, update, onChange} = openLast();
    update([...options.slice(0, 2), {value: "C", disabled: true}]);
    expect(field).not.toHaveAttribute("aria-activedescendant");
    fireEvent.keyDown(field, {key: "Enter"});
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps the same active value through reordering", () => {
    const {field, update, onChange} = openLast();
    update([...options].reverse());
    expect(field).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", {name: "C"}).id,
    );
    fireEvent.keyDown(field, {key: "Enter"});
    expect(onChange).toHaveBeenCalledWith("C");
  });
});

it("does not commit hidden results while a combobox is loading", () => {
  const onChange = vi.fn();
  const {rerender} = render(
    <ComboboxFilled options={options} onChange={onChange} />,
  );
  const field = screen.getByRole("combobox");
  fireEvent.keyDown(field, {key: "ArrowDown"});
  rerender(<ComboboxFilled loading options={options} onChange={onChange} />);
  fireEvent.keyDown(field, {key: "ArrowDown"});
  fireEvent.keyDown(field, {key: "Enter"});
  expect(field).not.toHaveAttribute("aria-activedescendant");
  expect(onChange).not.toHaveBeenCalled();
});

it.each([
  ["filled", ComboboxFilled],
  ["outlined", ComboboxOutlined],
] as const)(
  "prevents an implicit form submit after the active %s result disappears",
  async (_, Control) => {
    const user = userEvent.setup();
    const submit = vi.fn();
    const onChange = vi.fn();
    const form = (items: typeof options) => (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}>
        <Control
          name="fruit"
          defaultValue="A"
          options={items}
          onChange={onChange}
        />
        <button type="submit">Save</button>
      </form>
    );
    const {rerender} = render(form(options));
    await user.tab();
    await user.keyboard("{ArrowDown}{End}");
    rerender(form(options.slice(0, 1)));
    await user.keyboard("{Enter}");
    expect(submit).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard("{Escape}{Enter}");
    expect(submit).toHaveBeenCalledTimes(1);
  },
);
