import {fireEvent, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {axe} from "jest-axe";
import {describe, it, expect, vi} from "vitest";
import {Dropdown} from "../dropdown/Dropdown";
import {OverflowMenu} from "../overflow-menu/OverflowMenu";
import {SplitButton} from "../button/SplitButton";
import {Menu} from "./Menu";

const items = (
  <>
    <Menu.Item label="Open" />
    <Menu.Item label="Other" />
  </>
);

describe("Vertical menus", () => {
  it.each(["dropdown", "overflow", "split"])(
    "opens %s by either arrow and restores focus",
    async (kind) => {
      const user = userEvent.setup();
      render(
        kind === "split" ? (
          <SplitButton menu={items}>Save</SplitButton>
        ) : kind === "dropdown" ? (
          <Dropdown menu={items}>
            <button>Options</button>
          </Dropdown>
        ) : (
          <OverflowMenu menu={items}>
            <button>Options</button>
          </OverflowMenu>
        ),
      );
      const trigger = screen.getByRole("button", {name: /options/i});
      trigger.focus();
      await user.keyboard("{ArrowUp}");
      expect(screen.getByRole("menuitem", {name: "Other"})).toHaveFocus();
      expect(trigger.getAttribute("aria-controls")).toBe(
        screen.getByRole("menu", {name: /options/i}).id,
      );
      await user.keyboard("{Escape}");
      expect(trigger).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(screen.getByRole("menuitem", {name: "Open"})).toHaveFocus();
    },
  );

  it("moves through disabled items without activating them", async () => {
    const action = vi.fn();
    const close = vi.fn();
    const user = userEvent.setup();
    render(
      <Menu onClose={close}>
        <Menu.Item disabled label="Open" onClick={action} />
        <Menu.Divider />
        <Menu.Sub label="More" disabled>
          <Menu.Item label="More options" />
        </Menu.Sub>
        <Menu.Item label="Share" />
      </Menu>,
    );
    expect(screen.getByRole("menuitem", {name: "Open"})).toHaveFocus();
    await user.keyboard("{Enter} {ArrowDown}{ArrowRight}{Enter}");
    expect(screen.getByRole("menuitem", {name: "More"})).toHaveFocus();
    expect(screen.getAllByRole("menu")).toHaveLength(1);
    expect(action).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", {name: "Share"})).toHaveFocus();
  });

  it("uses primary text for naming and typeahead, with details announced separately", async () => {
    const {container} = render(
      <Menu aria-label="File">
        <Menu.Item
          label="One"
          leftElement="home"
          supportingText="Details"
          rightElement="⌘1"
        />
        <Menu.Item label="Other" selected />
        <Menu.Item label="Open" keepOpen selected={false} />
      </Menu>,
    );
    const first = screen.getByRole("menuitem", {name: "One"});
    expect(first).toHaveAccessibleDescription(/Details/);
    fireEvent.keyDown(first, {key: "o"});
    const second = screen.getByRole("menuitemradio", {checked: true});
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, {key: "o"});
    expect(
      screen.getByRole("menuitemcheckbox", {checked: false}),
    ).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("names the submenu, enters it and closes one level on Escape", async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    render(
      <Menu onClose={close}>
        <Menu.Sub label="File" supportingText="More actions">
          {items}
        </Menu.Sub>
      </Menu>,
    );
    const trigger = screen.getByRole("menuitem", {name: "File"});
    expect(trigger).toHaveAccessibleDescription("More actions");
    await user.keyboard("{ArrowRight}");
    expect(trigger.getAttribute("aria-controls")).toBe(
      screen.getByRole("menu", {name: "File"}).id,
    );
    expect(screen.getByRole("menuitem", {name: "Open"})).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(close).not.toHaveBeenCalled();
    expect(trigger).toHaveFocus();
  });
});
