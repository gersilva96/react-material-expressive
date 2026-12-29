import {createRef} from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import {userEvent} from "@testing-library/user-event";
import {describe, expect, it, vi} from "vitest";
import {NavigationBar} from "../navigation-bar/NavigationBar";
import {Search} from "./Search";

describe("Search", () => {
  it("keeps the resting field below navigation and dims the page behind the active field", async () => {
    const user = userEvent.setup();
    render(
      <>
        <div className="overflow-hidden">
          <Search result={<Search.Item label="Recent" />}>
            <Search.Input />
          </Search>
        </div>
        <NavigationBar className="fixed bottom-0 z-[var(--md-sys-z-sticky)]" />
      </>,
    );
    const bar = screen.getByRole("search");
    expect(bar.className).not.toContain("z-");
    const input = screen.getByRole("searchbox");
    await user.click(input);
    const item = await screen.findByRole("button", {name: "Recent"});
    expect(bar.contains(item)).toBe(false);
    const scrim = bar.querySelector("[data-search-scrim]");
    expect(scrim).toHaveClass(
      "pointer-events-none",
      "fixed",
      "inset-0",
      "bg-scrim/32",
    );
    expect(scrim?.nextElementSibling).toContainElement(input);
    expect(item.closest('[class*="--md-sys-z-dropdown"]')).not.toBeNull();
    expect(bar.className).not.toContain("z-");
    await user.click(screen.getByRole("navigation"));
    expect(screen.queryByRole("button")).toBeNull();
    expect(scrim).not.toBeInTheDocument();
  });

  it("keeps one stationary scrim during nested scrolling, including when results flip", async () => {
    const user = userEvent.setup();
    render(
      <div data-testid="scroller" className="overflow-auto">
        <Search layout="docked" result={<Search.Item label="Recent" />}>
          <Search.Input />
        </Search>
      </div>,
    );
    const bar = screen.getByRole("search");
    const input = screen.getByRole("searchbox");
    const scroller = screen.getByTestId("scroller");
    let top = 100;
    bar.getBoundingClientRect = () => new DOMRect(32, top, 336, 56);
    await user.click(input);
    const panel = await screen.findByRole("group", {name: "Search results"});
    panel.getBoundingClientRect = () => new DOMRect(32, 0, 336, 182);
    const scrim = bar.querySelector("[data-search-scrim]");
    expect(scrim).toBeInTheDocument();
    for (top of [140, 160, window.innerHeight - 80, 104]) {
      fireEvent.scroll(scroller);
      expect(bar.querySelector("[data-search-scrim]")).toBe(scrim);
      expect(scrim).not.toHaveAttribute("style");
      expect(input).toHaveFocus();
      expect(panel.style.top).toBe(
        (top === window.innerHeight - 80 ? top - 184 : top + 58) + "px",
      );
    }
    await user.keyboard("{Escape}");
    expect(scrim).not.toBeInTheDocument();
  });

  it("keeps keyboard navigation and activation working across the portal", async () => {
    const user = userEvent.setup();
    const pick = vi.fn();
    render(
      <Search
        result={
          <>
            <Search.Item label="One" />
            <Search.Item label="Two" onClick={pick} />
          </>
        }>
        <Search.Input />
      </Search>,
    );
    const input = screen.getByRole("searchbox", {name: "Search"});
    await user.click(input);
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByText("Two").closest("button")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(input).toHaveFocus();
    expect(screen.queryByRole("button")).toBeNull();
    await user.click(input);
    await user.click(screen.getByText("Two"));
    expect(pick).toHaveBeenCalledOnce();
  });

  it("returns from full-screen search to the bar without refocusing the editable field", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();
    render(
      <Search
        layout="full-screen"
        labels={{back: "Volver"}}
        result={<Search.Item label="One" />}>
        <Search.Input ref={ref} labels={{placeholder: "Buscar"}} />
      </Search>,
    );
    const input = screen.getByRole("searchbox", {name: "Buscar"});
    await user.type(input, "abc");
    expect(ref.current).toBe(input);
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    expect(input).toHaveFocus();
    await user.click(screen.getByRole("button", {name: "Volver"}));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("search")).toHaveFocus();
    expect(input).not.toHaveFocus();
    expect(ref.current).toBe(input);
    expect(input).toHaveValue("abc");
    expect(document.body.style.overflow).toBe("");
    await user.tab();
    expect(input).toHaveFocus();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{ArrowDown}{Escape}");
    expect(input).toHaveFocus();
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.type(input, "d");
    await user.click(screen.getByText("One"));
    expect(screen.getByRole("search")).toHaveFocus();
    expect(input).toHaveValue("abcd");
  });
});

it("uses full-screen results on compact screens without raising a bar-only field", async () => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  try {
    const {rerender} = render(
      <Search>
        <Search.Input />
      </Search>,
    );
    const input = screen.getByRole("searchbox");
    fireEvent.focus(input);
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(
      <Search result={<Search.Item label="Matches" />}>
        <Search.Input />
      </Search>,
    );
    expect(await screen.findByRole("dialog")).toContainElement(input);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("reveals a docked search hidden behind sticky navigation before positioning results", async () => {
  const user = userEvent.setup();
  render(
    <>
      <Search layout="docked" result={<Search.Item label="Alex" />}>
        <Search.Input />
      </Search>
      <NavigationBar />
    </>,
  );
  const bar = screen.getByRole("search");
  const nav = screen.getByRole("navigation");
  const field = screen.getByRole("searchbox");
  let top = 304;
  bar.getBoundingClientRect = () => new DOMRect(32, top, 336, 56);
  const reveal = vi.fn(() => {
    top = 164;
  });
  bar.scrollIntoView = reveal;
  const previous = document.elementFromPoint;
  document.elementFromPoint = (_, y) => (y >= 320 ? nav : field);
  try {
    await user.click(field);
    expect(reveal).toHaveBeenCalledTimes(1);
    expect(field).toHaveFocus();
    const panel = await screen.findByRole("group", {name: "Search results"});
    expect(panel.style.top).toBe("222px");
    expect(panel.style.minHeight).toContain("182px");
    expect(panel.style.minHeight).not.toContain("240px");
    await user.keyboard("{Escape}");
    expect(bar.querySelector('[class*="--md-sys-z-dropdown"]')).toBeNull();
  } finally {
    document.elementFromPoint = previous;
  }
});

it("does not scroll the page when the field is already fully visible", async () => {
  render(
    <Search layout="docked" result={<Search.Item label="Alex" />}>
      <Search.Input />
    </Search>,
  );
  const bar = screen.getByRole("search");
  bar.getBoundingClientRect = () => new DOMRect(32, 80, 336, 56);
  bar.scrollIntoView = vi.fn();
  const previous = document.elementFromPoint;
  document.elementFromPoint = () => bar;
  try {
    await userEvent.setup().click(screen.getByRole("searchbox"));
    expect(bar.scrollIntoView).not.toHaveBeenCalled();
  } finally {
    document.elementFromPoint = previous;
  }
});

it("links the portaled panel to its own field when CSS anchoring is available", async () => {
  vi.stubGlobal("CSS", {...globalThis.CSS, supports: () => true});
  try {
    render(
      <>
        <Search layout="docked" result={<Search.Item label="First" />}>
          <Search.Input />
        </Search>
        <Search layout="docked" result={<Search.Item label="Second" />}>
          <Search.Input />
        </Search>
      </>,
    );
    const [first, second] = screen.getAllByRole("searchbox");
    const user = userEvent.setup();
    await user.click(first);
    const firstPanel = await screen.findByRole("group", {
      name: "Search results",
    });
    const firstId =
      first.closest<HTMLElement>('[role="search"]')!.style.anchorName;
    expect(firstId).toMatch(/^--search-/);
    expect(firstPanel.style.positionAnchor).toBe(firstId);
    await user.click(second);
    const secondPanel = await screen.findByRole("group", {
      name: "Search results",
    });
    const secondId =
      second.closest<HTMLElement>('[role="search"]')!.style.anchorName;
    expect(secondId).not.toBe(firstId);
    expect(secondPanel.style.positionAnchor).toBe(secondId);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("keeps the dialog edge to edge while fitting its content above the keyboard", async () => {
  const viewport = Object.assign(new EventTarget(), {
    height: 650,
    offsetTop: 0,
    scale: 1,
  });
  vi.stubGlobal("visualViewport", viewport);
  try {
    const user = userEvent.setup();
    render(
      <Search layout="full-screen" result={<Search.Item label="Recent" />}>
        <Search.Input />
      </Search>,
    );
    const input = screen.getByRole("searchbox");
    await user.click(input);
    const dialog = screen.getByRole("dialog");
    const results = screen.getByRole("group", {name: "Search results"});
    const content = results.parentElement!;
    expect(dialog).toHaveClass("fixed", "inset-0", "bg-surface-container-low");
    expect(content).not.toBe(dialog);
    expect(content).toContainElement(input);
    expect(content.style.height).toBe("650px");
    expect(results).toHaveClass(
      "min-h-0",
      "overflow-y-auto",
      "overflow-x-hidden",
    );
    expect(results).not.toContainElement(input);
    viewport.height = 276;
    viewport.dispatchEvent(new Event("resize"));
    viewport.offsetTop = 40;
    viewport.dispatchEvent(new Event("scroll"));
    expect(dialog.style.height).toBe("");
    expect(dialog.style.top).toBe("");
    expect(content.style.height).toBe("276px");
    expect(content.style.top).toBe("40px");
    viewport.scale = 2;
    viewport.dispatchEvent(new Event("resize"));
    expect(content.style.height).toBe("");
    expect(content.style.top).toBe("");
    viewport.scale = 1;
    viewport.dispatchEvent(new Event("resize"));
    await user.keyboard("{Escape}");
    viewport.dispatchEvent(new Event("resize"));
    expect(content.style.height).toBe("");
    expect(content.style.top).toBe("");
    expect(input).toHaveFocus();
  } finally {
    vi.unstubAllGlobals();
  }
});
