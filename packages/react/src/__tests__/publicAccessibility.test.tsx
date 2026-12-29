import {fireEvent, render, screen} from "@testing-library/react";
import {axe} from "jest-axe";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from "vitest";
import {Search} from "../index";
import {examples} from "./publicExamples";

async function checkMarkup() {
  // Scan the whole body so portaled controls are included. A browser
  // is required to check color contrast and target geometry.
  const results = await axe(document.body, {
    runOnly: {
      type: "tag",
      values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
    },
    rules: {"color-contrast": {enabled: false}},
  });
  expect(results).toHaveNoViolations();
}

describe("Public component accessibility", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", (media: string) =>
      Object.assign(new EventTarget(), {media, matches: false}),
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each(Object.entries(examples))(
    "%s renders and passes automated markup checks",
    async (_, example) => {
      const {container} = render(example);
      expect(
        container.firstElementChild ?? container.nextElementSibling,
      ).not.toBeNull();
      await checkMarkup();
    },
  );

  it.each(["Dropdown", "OverflowMenu", "SplitButton"] as const)(
    "checks the open %s menu and its trigger",
    async (name) => {
      render(examples[name]);
      const trigger = screen.getByRole("button", {expanded: false});
      fireEvent.click(trigger);
      expect(await screen.findByRole("menu")).toBeInTheDocument();
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      await checkMarkup();
    },
  );

  it.each([
    "ComboboxFilled",
    "ComboboxOutlined",
    "SelectFilled",
    "SelectOutlined",
  ] as const)("checks the open %s listbox", async (name) => {
    render(examples[name]);
    const trigger = screen.getByRole("combobox", {name: "Color"});
    // jsdom does not implement scrolling.
    if (!("scrollIntoView" in Element.prototype)) {
      Object.defineProperty(Element.prototype, "scrollIntoView", {
        configurable: true,
        value: vi.fn(),
      });
      onTestFinished(() => {
        Reflect.deleteProperty(Element.prototype, "scrollIntoView");
      });
    }
    fireEvent.keyDown(trigger, {key: "ArrowDown"});
    const listbox = await screen.findByRole("listbox");
    expect(trigger).toHaveAttribute("aria-controls", listbox.id);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const active = trigger.getAttribute("aria-activedescendant");
    expect(active).toBeTruthy();
    expect(listbox).toContainElement(document.getElementById(active!));
    await checkMarkup();
  });

  it.each(["full-screen", "docked"] as const)(
    "checks %s search results",
    async (layout) => {
      render(
        <Search layout={layout} result={<Search.Item label="Inbox" />}>
          <Search.Input />
        </Search>,
      );
      const field = screen.getByRole("searchbox");
      fireEvent.focus(field);
      const result = await screen.findByRole("button", {name: "Inbox"});
      expect(
        document.getElementById(field.getAttribute("aria-controls")!),
      ).toContainElement(result);
      if (layout === "full-screen")
        expect(screen.getByRole("dialog")).toHaveAccessibleName("Search");
      await checkMarkup();
    },
  );
});
