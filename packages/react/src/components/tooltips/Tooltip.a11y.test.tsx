import userEvent from "@testing-library/user-event";
import {fireEvent, render, screen} from "@testing-library/react";
import {axe} from "jest-axe";
import {describe, expect, it} from "vitest";
import {Tooltip} from "./Tooltip";

describe("Tooltip a11y", () => {
  it("renders the trigger and the tooltip text", () => {
    render(
      <Tooltip text="Save to favorites">
        <button type="button">Fav</button>
      </Tooltip>,
    );
    expect(screen.getByRole("button", {name: "Fav"})).toBeInTheDocument();
    expect(screen.getByRole("tooltip")).toHaveTextContent("Save to favorites");
  });

  it("describes the trigger via aria-describedby pointing at the tooltip", () => {
    render(
      <Tooltip text="Save to favorites">
        <button type="button">Fav</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole("button", {name: "Fav"});
    const tooltip = screen.getByRole("tooltip");

    const described = trigger.getAttribute("aria-describedby");
    expect(described).toBeTruthy();
    expect(described!.split(" ")).toContain(tooltip.id);
    expect(tooltip).toHaveTextContent("Save to favorites");
  });

  it("preserves an existing aria-describedby on the trigger", () => {
    render(
      <Tooltip text="Save to favorites">
        <button aria-describedby="x" type="button">
          Fav
        </button>
      </Tooltip>,
    );
    const trigger = screen.getByRole("button", {name: "Fav"});
    const tooltip = screen.getByRole("tooltip");

    const ids = trigger.getAttribute("aria-describedby")!.split(" ");
    expect(ids).toContain("x");
    expect(ids).toContain(tooltip.id);
  });

  it("toggles the wrapper data-dismissed attribute on Escape", () => {
    const {container} = render(
      <Tooltip text="Save to favorites">
        <button type="button">Fav</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole("button", {name: "Fav"});
    const wrapper = container.querySelector(".group")!;

    expect(wrapper).not.toHaveAttribute("data-dismissed");
    fireEvent.keyDown(trigger, {key: "Escape"});
    expect(wrapper).toHaveAttribute("data-dismissed");
  });

  it("has no accessibility violations", async () => {
    const {container} = render(
      <Tooltip text="Save to favorites">
        <button type="button">Fav</button>
      </Tooltip>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

it("keeps two rich actions in focus order and returns to the trigger on Escape", async () => {
  const user = userEvent.setup();
  render(
    <>
      <Tooltip
        variant="rich"
        action={
          <>
            <button>Details</button>
            <button>Dismiss</button>
          </>
        }
        text="Sync your files"
        title="Updates">
        <button>Help</button>
      </Tooltip>
      <button>Next</button>
    </>,
  );
  const trigger = screen.getByRole("button", {name: "Help"});
  await user.tab();
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveAccessibleDescription("Updates Sync your files");
  await user.tab();
  expect(screen.getByRole("button", {name: "Details"})).toHaveFocus();
  await user.tab();
  expect(screen.getByRole("button", {name: "Dismiss"})).toHaveFocus();
  await user.keyboard("{Escape}");
  expect(trigger).toHaveFocus();
  await user.tab();
  expect(screen.getByRole("button", {name: "Next"})).toHaveFocus();
});

it("opens persistent help on click, ignores hover and closes outside", async () => {
  const user = userEvent.setup();
  const {container} = render(
    <>
      <Tooltip variant="rich" persistent text="Help text">
        <button>Help</button>
      </Tooltip>
      <button>Elsewhere</button>
    </>,
  );
  const trigger = screen.getByRole("button", {name: "Help"});
  await user.hover(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  await user.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  await user.unhover(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  await user.click(screen.getByRole("button", {name: "Elsewhere"}));
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(await axe(container)).toHaveNoViolations();
});
