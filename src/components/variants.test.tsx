import {fireEvent, render, screen} from "@testing-library/react";
import {describe, expect, it, vi} from "vitest";
import {Checkbox} from "../elements/common/Checkbox";
import {Dialog} from "./dialogs/Dialog";
import {Divider} from "./divider/Divider";
import {NavigationRail} from "./navigation-rail/NavigationRail";
import {BottomSheet} from "./sheets/BottomSheet";
import {SideSheet} from "./sheets/SideSheet";
import {TopAppBar} from "./top-app-bar/TopAppBar";
import {Search} from "./search/Search";
import {TabsPrimary} from "./tabs/TabsPrimary";
import {TabsSecondary} from "./tabs/TabsSecondary";

describe("Material variants", () => {
  it("keeps standard sheets in flow without a focus trap, scrim or Escape handler", () => {
    const close = vi.fn();
    render(
      <>
        <BottomSheet
          variant="standard"
          isVisible
          label="Details"
          onClose={close}
        />
        <SideSheet
          variant="standard"
          isVisible
          title="Options"
          onClose={close}
        />
      </>,
    );
    expect(screen.getByRole("region", {name: "Details"})).toBeInTheDocument();
    expect(
      screen.getByRole("complementary", {name: "Options"}),
    ).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
    fireEvent.keyDown(document, {key: "Escape"});
    expect(close).not.toHaveBeenCalled();
  });
  it("keeps scroll locked while an overlapping modal is still visible", () => {
    const dialog = render(
      <Dialog fullScreen label="Edit" isVisible onClose={() => {}} />,
    );
    expect(screen.getByRole("dialog")).toHaveClass("h-full", "w-full");
    const sheet = render(<SideSheet isVisible title="Options" />);
    dialog.unmount();
    expect(document.body.style.overflow).toBe("hidden");
    sheet.unmount();
    expect(document.body.style.overflow).toBe("");
  });
  it("allows removal of the collapsed rail", () => {
    const {rerender} = render(<NavigationRail hideWhenCollapsed />);
    expect(screen.queryByRole("navigation")).toBeNull();
    rerender(<NavigationRail hideWhenCollapsed expanded />);
    expect(screen.getByRole("navigation")).toBeInTheDocument();
  });
  it("composes search in the app bar and preserves a separate trailing action", () => {
    render(
      <TopAppBar>
        <TopAppBar.Search rightElement={<button>Settings</button>}>
          <Search>
            <Search.Input />
          </Search>
        </TopAppBar.Search>
      </TopAppBar>,
    );
    expect(screen.getByRole("banner")).toContainElement(
      screen.getByRole("searchbox"),
    );
    expect(screen.getByRole("search")).not.toContainElement(
      screen.getByText("Settings"),
    );
  });
  it("shows a native mixed checkbox and an oriented separator", () => {
    render(
      <>
        <Checkbox indeterminate label="Select all" />
        <Divider vertical />
      </>,
    );
    expect(screen.getByRole("checkbox")).toBePartiallyChecked();
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-orientation",
      "vertical",
    );
  });
  it("keeps tabs with repeated IDs in separate lists operable", () => {
    const tabs = [
      {id: "first", disabled: true, header: "Disabled"},
      {id: "same", header: "First", content: "Panel"},
      {id: 'a"b', header: "Second", content: 0},
    ];
    render(
      <>
        <TabsPrimary tabs={tabs} />
        <TabsSecondary scrollable tabs={tabs} />
      </>,
    );
    const [first, other] = screen.getAllByRole("tab", {name: "First"});
    expect(first.id).not.toBe(other.id);
    expect(first.tabIndex).toBe(0);
    fireEvent.keyDown(first, {key: "ArrowRight"});
    expect(screen.getAllByRole("tab", {name: "Second"})[0]).toHaveFocus();
    for (const tab of screen.getAllByRole("tab", {selected: true}))
      expect(
        document.getElementById(tab.getAttribute("aria-controls")!),
      ).toHaveAttribute("aria-labelledby", tab.id);
  });
});

it("ignores hidden and roving controls when wrapping Tab", () => {
  render(
    <Dialog isVisible label="Choose" onClose={() => {}}>
      <button>First</button>
      <button>Last</button>
      <button tabIndex={-1}>Other cell</button>
      <input type="hidden" />
    </Dialog>,
  );
  const last = screen.getByText("Last");
  last.focus();
  fireEvent.keyDown(last, {key: "Tab"});
  expect(screen.getByText("First")).toHaveFocus();
});

it("lets only the top modal handle Escape and restore focus", () => {
  render(<button>Launch</button>);
  const launch = screen.getByText("Launch");
  launch.focus();
  const lowerClose = vi.fn(),
    upperClose = vi.fn();
  const lower = render(<Dialog isVisible onClose={lowerClose} label="Lower" />);
  const upper = render(
    <SideSheet isVisible title="Upper" onClose={upperClose} />,
  );
  fireEvent.keyDown(document, {key: "Escape"});
  expect(upperClose).toHaveBeenCalledOnce();
  expect(lowerClose).not.toHaveBeenCalled();
  lower.unmount();
  expect(screen.getByRole("dialog", {name: "Upper"})).toHaveFocus();
  upper.unmount();
  expect(launch).toHaveFocus();
});

it("preserves the initially active tab across reordering", () => {
  const a = {id: "a", header: "A"},
    b = {id: "b", header: "B"};
  const {rerender} = render(<TabsSecondary tabs={[a, b]} />);
  rerender(<TabsSecondary tabs={[b, a]} />);
  expect(screen.getByRole("tab", {selected: true})).toHaveTextContent("A");
});
