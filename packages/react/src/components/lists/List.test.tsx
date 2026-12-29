import {fireEvent, render, screen} from "@testing-library/react";
import {axe} from "jest-axe";
import {describe, expect, it, vi} from "vitest";
import {List} from "./List";

describe("List", () => {
  it("distinguishes segmented and standard rows, including two-line overlines", () => {
    const {rerender} = render(
      <List>
        <List.Item label="Today" headline="Inbox" />
      </List>,
    );
    expect(screen.getByRole("list")).toHaveClass("gap-0.5");
    expect(screen.getByRole("listitem")).toHaveClass(
      "bg-surface",
      "first:rounded-t-large",
      "last:rounded-b-large",
    );
    expect(
      screen.getByText("Today").closest(".min-h-\\[72px\\]"),
    ).not.toBeNull();
    rerender(
      <List variant="standard">
        <List.Item headline="Inbox" />
      </List>,
    );
    expect(screen.getByRole("list")).not.toHaveClass("gap-0.5");
    expect(screen.getByRole("listitem")).toHaveClass("rounded-extra-small");
  });

  it.each(["single", "multiple"] as const)(
    "exposes %s selection, skips disabled options and wraps",
    async (selection) => {
      const choose = vi.fn();
      const {container} = render(
        <List aria-label="Folders" selection={selection}>
          <List.Item headline="Inbox" onClick={choose} />
          <List.Item disabled headline="Trash" />
          <List.Item selected headline="Drafts" />
        </List>,
      );
      const list = screen.getByRole("listbox", {name: "Folders"});
      expect(list).toHaveAttribute(
        "aria-multiselectable",
        String(selection === "multiple"),
      );
      const [inbox, trash, drafts] = screen.getAllByRole("option");
      expect(drafts).toHaveAttribute("aria-selected", "true");
      expect(drafts.tabIndex).toBe(0);
      expect(trash).toHaveAttribute("aria-disabled", "true");
      expect(inbox.tabIndex).toBe(-1);
      fireEvent.keyDown(drafts, {key: "ArrowUp"});
      expect(inbox).toHaveFocus();
      expect(choose).not.toHaveBeenCalled();
      fireEvent.keyDown(inbox, {key: " "});
      fireEvent.keyDown(inbox, {key: "Enter"});
      expect(choose).toHaveBeenCalledTimes(2);
      fireEvent.keyDown(inbox, {key: "ArrowLeft"});
      expect(drafts).toHaveFocus();
      expect(await axe(container)).toHaveNoViolations();
    },
  );

  it("keeps secondary actions separate, with a single Tab stop and wrapping focus", () => {
    const primary = vi.fn();
    const secondary = vi.fn();
    render(
      <List>
        <List.Item
          headline="Read"
          onClick={primary}
          actions={<button onClick={secondary}>Star</button>}
        />
        <List.Item headline="Docs" href="#docs" />
      </List>,
    );
    const [read, star] = screen.getAllByRole("button");
    const link = screen.getByRole("link");
    expect(read).not.toContainElement(star);
    expect(read.tabIndex).toBe(0);
    expect(star.tabIndex).toBe(-1);
    fireEvent.keyDown(read, {key: "ArrowRight"});
    expect(star).toHaveFocus();
    fireEvent.click(star);
    expect(secondary).toHaveBeenCalledOnce();
    expect(primary).not.toHaveBeenCalled();
    fireEvent.keyDown(star, {key: "ArrowDown"});
    expect(link).toHaveFocus();
    fireEvent.keyDown(link, {key: "ArrowDown"});
    expect(read).toHaveFocus();
  });

  it("expands details with a named trigger and keeps nested keyboard navigation scoped", () => {
    render(
      <List>
        <List.Item
          headline="Folders"
          details={
            <List>
              <List.Item headline="Personal" href="#personal" />
              <List.Item headline="Work" href="#work" />
            </List>
          }
        />
        <List.Item headline="Settings" href="#settings" />
      </List>,
    );
    const toggle = screen.getByRole("button", {
      name: "Folders",
      expanded: false,
    });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const personal = screen.getByRole("link", {name: "Personal"});
    expect(
      document.getElementById(toggle.getAttribute("aria-controls")!),
    ).toContainElement(personal);
    fireEvent.keyDown(personal, {key: "ArrowUp"});
    expect(screen.getByRole("link", {name: "Work"})).toHaveFocus();
    fireEvent.click(toggle);
    expect(screen.queryByRole("link", {name: "Work"})).toBeNull();
  });
});
