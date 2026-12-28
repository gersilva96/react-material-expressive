import {useState} from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import {axe} from "jest-axe";
import {describe, expect, it, vi} from "vitest";
import {Chips} from "./Chips";

describe("Chips (a11y)", () => {
  it("renders the label as a chip button", () => {
    render(
      <Chips onRemove={() => {}} variant="input">
        Tag
      </Chips>,
    );
    expect(screen.getByRole("button", {name: "Tag"})).toBeInTheDocument();
  });

  it("exposes a separate Remove button not nested inside the chip body", () => {
    render(
      <Chips onRemove={() => {}} variant="input">
        Tag
      </Chips>,
    );
    const remove = screen.getByRole("button", {name: "Remove"});
    const chip = screen.getByRole("button", {name: "Tag"});
    expect(remove).not.toBe(chip);
    // Interactive controls cannot legally nest inside a <button>.
    expect(chip).not.toContainElement(remove);
    expect(remove).not.toContainElement(chip);
  });

  it("calls onRemove when the remove button is clicked", () => {
    const onRemove = vi.fn();
    render(
      <Chips onRemove={onRemove} variant="input">
        Tag
      </Chips>,
    );
    fireEvent.click(screen.getByRole("button", {name: "Remove"}));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("renders the remove affordance as a real, enabled native button", () => {
    render(
      <Chips onRemove={() => {}} variant="input">
        Tag
      </Chips>,
    );
    const remove = screen.getByRole("button", {name: "Remove"});
    // A native <button> handles Enter/Space activation for free.
    expect(remove.tagName).toBe("BUTTON");
    expect(remove).not.toBeDisabled();
    expect(remove).toHaveAttribute("type", "button");
  });

  it("has no accessibility violations", async () => {
    const {container} = render(
      <Chips onRemove={() => {}} variant="input">
        Tag
      </Chips>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Expressive chips", () => {
  it("defaults to outlined filter chips and rounds selected and people chips", () => {
    render(
      <>
        <Chips>All</Chips>
        <Chips elevated selected>
          Starred
        </Chips>
        <Chips avatar leftElement="A" variant="input" onRemove={vi.fn()}>
          Ada
        </Chips>
      </>,
    );
    expect(screen.getByRole("button", {name: "All"})).toHaveClass(
      "rounded-medium",
      "border-outline-variant",
    );
    expect(
      screen.getByRole("button", {name: "Starred", pressed: true}),
    ).toHaveClass("rounded-full", "shadow-mm-1");
    expect(screen.getByRole("button", {name: "Ada"})).toHaveClass(
      "rounded-full",
    );
  });

  it.each(["Delete", "Backspace"])(
    "removes via %s without toggling the body",
    (key) => {
      const onRemove = vi.fn();
      const toggle = vi.fn();
      render(
        <Chips
          variant="input"
          onClick={toggle}
          onRemove={onRemove}
          labels={{remove: "Quitar"}}>
          Tag
        </Chips>,
      );
      const chip = screen.getByRole("button", {name: "Tag"});
      expect(
        screen.getByRole("button", {name: "Quitar"}),
      ).toHaveAccessibleDescription("Tag");
      fireEvent.keyDown(chip, {key});
      expect(onRemove).toHaveBeenCalledOnce();
      expect(toggle).not.toHaveBeenCalled();
    },
  );

  it("keeps the filter menu trigger independent and both actions disabled together", () => {
    const open = vi.fn();
    const toggle = vi.fn();
    const props = {
      onClick: toggle,
      onTrailingClick: open,
      rightElement: "▾",
      labels: {options: "Sort options"},
    };
    const {rerender} = render(<Chips {...props}>Sort</Chips>);
    const options = screen.getByRole("button", {name: "Sort options"});
    fireEvent.click(options);
    expect(open).toHaveBeenCalledOnce();
    expect(toggle).not.toHaveBeenCalled();
    rerender(
      <Chips {...props} disabled>
        Sort
      </Chips>,
    );
    expect(options).toBeDisabled();
    expect(screen.getByRole("button", {name: "Sort"})).toBeDisabled();
  });

  it("enters a radio group at the selected chip and wraps past disabled chips", async () => {
    const choose = vi.fn();
    const {container} = render(
      <Chips.Group aria-label="Day" selection="single">
        <Chips onClick={choose}>Mon</Chips>
        <Chips disabled>Tue</Chips>
        <Chips selected>Wed</Chips>
      </Chips.Group>,
    );
    const [mon, , wed] = screen.getAllByRole("radio");
    expect(wed).toHaveAttribute("aria-checked", "true");
    expect(wed.tabIndex).toBe(0);
    expect(mon.tabIndex).toBe(-1);
    fireEvent.keyDown(wed, {key: "ArrowLeft"});
    expect(mon).toHaveFocus();
    expect(choose).toHaveBeenCalledOnce();
    expect(await axe(container)).toHaveNoViolations();
  });
});

it("returns focus to the next chip after deleting an input in a group", async () => {
  function Recipients() {
    const [names, setNames] = useState(["Ada", "Sam"]);
    return (
      <Chips.Group aria-label="Recipients">
        {names.map((name) => (
          <Chips
            key={name}
            variant="input"
            onRemove={() => setNames(names.filter((n) => n !== name))}>
            {name}
          </Chips>
        ))}
      </Chips.Group>
    );
  }
  render(<Recipients />);
  const ada = screen.getByRole("button", {name: "Ada"});
  ada.focus();
  fireEvent.keyDown(ada, {key: "Delete"});
  await Promise.resolve();
  expect(screen.getByRole("button", {name: "Sam"})).toHaveFocus();
});
