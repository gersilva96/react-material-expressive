import {createRef} from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import {userEvent} from "@testing-library/user-event";
import {describe, expect, it, vi} from "vitest";
import {NavigationBar} from "../navigation-bar/NavigationBar";
import {Search} from "./Search";

describe("Search", () => {
  it("keeps scrolling content below sticky navigation and elevates only the results", async () => {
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
    expect(
      document.querySelector('[aria-hidden][style*="--md-sys-color-scrim"]'),
    ).toHaveClass("pointer-events-none");
    expect(item.closest('[class*="--md-sys-z-dropdown"]')).not.toBeNull();
    expect(bar.className).not.toContain("z-");
    await user.click(screen.getByRole("navigation"));
    expect(screen.queryByRole("button")).toBeNull();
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

  it("retains the same input, query and focus when leaving full-screen search", async () => {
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
    expect(input).toHaveFocus();
    expect(input).toHaveValue("abc");
    expect(document.body.style.overflow).toBe("");
    fireEvent.input(input, {target: {value: "abcd"}});
    expect(screen.getByRole("dialog")).toBeInTheDocument();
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
