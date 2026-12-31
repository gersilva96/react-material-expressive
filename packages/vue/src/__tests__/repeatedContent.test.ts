import {
  createSSRApp,
  h,
  Fragment,
  nextTick,
  ref,
  type Component,
  type VNode,
} from "vue";
import {renderToString} from "vue/server-renderer";
import {it, expect, vi} from "vitest";
import {
  Button,
  Search,
  MaterialSymbol,
  FABMenu,
  Tooltip,
  TabsPrimary,
  TabsSecondary,
  Switch,
  Dialog,
  SideSheet,
  BottomSheet,
  Snackbar,
  NavigationRail,
  Menu,
  Dropdown,
} from "../index";

// Use the hydration renderer, including for interactions after mount. Reuse
// the content across toggles, as a parent that never re-renders would.
async function hydrate(
  render: () => VNode,
  exercise: (root: HTMLElement) => Promise<void>,
) {
  const root = document.body.appendChild(document.createElement("div"));
  const warn = vi.spyOn(console, "warn");
  const error = vi.spyOn(console, "error");
  const client = createSSRApp({render});
  vi.useFakeTimers();
  try {
    root.innerHTML = await renderToString(createSSRApp({render}));
    client.mount(root);
    await settle();
    await exercise(root);
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  } finally {
    client.unmount();
    root.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
  }
}
async function settle(ms = 20) {
  await nextTick();
  await vi.advanceTimersByTimeAsync(ms);
}
const glyph = () => h(MaterialSymbol, {name: "star"});
const action = () => h(Button, {text: "Action", iconLeft: glyph()});
const click = async (el: HTMLElement, ms = 20) => {
  el.click();
  await settle(ms);
};

for (const layout of ["docked", "full-screen"] as const) {
  for (const shape of ["array", "fragment", "slot"]) {
    it(`Search ${layout} restores ${shape} suggestions, icons and keyboard navigation`, async () => {
      const choose = vi.fn();
      const rows = ["One", "Two"].map((label) =>
        h(Search.Item, {
          key: label,
          label,
          onClick: choose,
          leftElement: glyph(),
        }),
      );
      const result =
        shape === "array"
          ? rows
          : shape === "fragment"
            ? h(Fragment, rows)
            : undefined;
      const input = h(Search.Input as Component, {leftElement: glyph()});
      await hydrate(
        () =>
          h(
            Search,
            {layout, result},
            {
              default: () => input,
              ...(shape === "slot" ? {result: () => rows} : {}),
            },
          ),
        async (root) => {
          const field = root.querySelector("input")!;
          for (let i = 0; i < 3; i++) {
            await click(field);
            const panel = document.getElementById(
              field.getAttribute("aria-controls")!,
            )!;
            const options =
              panel.querySelectorAll<HTMLButtonElement>("[data-search-item]");
            expect([...options].map((n) => n.textContent)).toEqual([
              "starOne",
              "starTwo",
            ]);
            expect(root.querySelector("input")).toBe(field);
            field.dispatchEvent(
              new KeyboardEvent("keydown", {key: "ArrowDown", bubbles: true}),
            );
            expect(document.activeElement).toBe(options[0]);
            if (i === 2) options[0].click();
            else
              options[0].dispatchEvent(
                new KeyboardEvent("keydown", {key: "Escape", bubbles: true}),
              );
            await settle(200);
            expect(field.hasAttribute("aria-controls")).toBe(false);
            expect(panel.isConnected).toBe(false);
            expect(
              root.querySelector(".material-symbols-rounded")?.textContent,
            ).toBe("star");
          }
        },
      );
      expect(choose).toHaveBeenCalledTimes(1);
    });
  }
}
for (const [name, Control] of [
  ["TabsPrimary", TabsPrimary],
  ["TabsSecondary", TabsSecondary],
] as const) {
  it(name + " returns to a panel containing a component", async () => {
    const tabs = [
      {id: "a", header: "First", content: action()},
      {id: "b", header: "Second", content: "Plain"},
    ];
    await hydrate(
      () => h(Control, {tabs}),
      async (root) => {
        const buttons = root.querySelectorAll<HTMLButtonElement>("[role=tab]");
        for (let i = 0; i < 2; i++) {
          await click(buttons[1]);
          expect(root.querySelector("[role=tabpanel]")?.textContent).toBe(
            "Plain",
          );
          await click(buttons[0]);
          expect(root.querySelector("[role=tabpanel]")?.textContent).toContain(
            "starAction",
          );
        }
      },
    );
  });
}
it("reopens a persistent tooltip with a custom action", async () => {
  const button = action();
  await hydrate(
    () =>
      h(
        Tooltip,
        {variant: "rich", persistent: true, title: "Note", action: button},
        () => h("button", "Info"),
      ),
    async (root) => {
      for (let i = 0; i < 3; i++) {
        await click(root.querySelector("button")!);
        const button = root.querySelector<HTMLButtonElement>(
          "[data-tooltip-open] button",
        )!;
        expect(button?.textContent).toContain("starAction");
        await click(button);
      }
    },
  );
});
it("reopens a FAB menu with a stable array of items", async () => {
  const items = [h(FABMenu.Item, {label: "Mail", icon: glyph()})];
  await hydrate(
    () => h(FABMenu, {icon: glyph()}, () => items),
    async (root) => {
      for (let i = 0; i < 3; i++) {
        await click(root.querySelector<HTMLButtonElement>(".fabMenuTrigger")!);
        const row = root.querySelector<HTMLButtonElement>(".fabMenuItem")!;
        expect(row?.textContent).toContain("starMail");
        await click(row, 400);
      }
    },
  );
});
it("restores the checked icon after toggling a switch twice", async () => {
  const icon = glyph();
  await hydrate(
    () => h(Switch as Component, {icon, label: "Notify"}),
    async (root) => {
      const field = root.querySelector("input")!;
      for (let i = 0; i < 3; i++) {
        await click(field);
        expect(root.textContent).toContain("star");
        await click(field);
        expect(root.textContent).not.toContain("star");
      }
    },
  );
});
for (const [name, Control] of [
  ["Dialog", Dialog],
  ["SideSheet", SideSheet],
  ["BottomSheet", BottomSheet],
  ["Snackbar", Snackbar],
  ["NavigationRail", NavigationRail],
] as [string, Component][]) {
  it(name + " restores stable consumer content after exit", async () => {
    const open = ref(false);
    const content = action();
    await hydrate(
      () =>
        h(
          Control,
          {
            ...(name === "NavigationRail"
              ? {expanded: open.value, hideWhenCollapsed: true}
              : {isVisible: open.value}),
            ...(name === "Snackbar" ? {button: content, text: "Message"} : {}),
            onClose: () => (open.value = false),
          },
          () => content,
        ),
      async (root) => {
        for (let i = 0; i < 3; i++) {
          open.value = true;
          await settle();
          expect(root.textContent).toContain("starAction");
          open.value = false;
          await settle(400);
          expect(root.textContent).not.toContain("Action");
        }
      },
    );
  });
}
it("reopens grouped menu entries with a nested icon", async () => {
  const menu = h(Menu.Group, null, () => [
    h(Menu.Item, {label: "One", leftElement: glyph()}),
  ]);
  await hydrate(
    () => h(Dropdown, {menu}, () => h("button", "Open")),
    async (root) => {
      for (let i = 0; i < 3; i++) {
        await click(root.querySelector("button")!);
        expect(
          document.querySelector("[role=menuitem]")?.textContent,
        ).toContain("starOne");
        await click(root.querySelector("button")!, 300);
      }
    },
  );
});

it("reopens a cached result wrapped in native markup after a second Escape", async () => {
  const result = h("section", [
    h(Search.Item, {label: "Result", leftElement: glyph()}),
  ]);
  await hydrate(
    () =>
      h(Search, {result, layout: "docked"}, () => h(Search.Input as Component)),
    async (root) => {
      const input = root.querySelector("input")!;
      for (let i = 0; i < 3; i++) {
        await click(input);
        expect(document.querySelector("[data-search-item]")?.textContent).toBe(
          "starResult",
        );
        input.dispatchEvent(
          new KeyboardEvent("keydown", {key: "Escape", bubbles: true}),
        );
        await settle(220);
      }
    },
  );
});

it("remounts both tooltip actions supplied in an array", async () => {
  const buttons = [action(), action()];
  await hydrate(
    () =>
      h(
        Tooltip,
        {variant: "rich", persistent: true, title: "Note", action: buttons},
        () => h("button", "Open"),
      ),
    async (root) => {
      for (let i = 0; i < 3; i++) {
        await click(root.querySelector("button")!);
        const actions = root.querySelectorAll<HTMLButtonElement>(
          "[data-tooltip-open] button",
        );
        expect(actions.length).toBe(2);
        await click(actions[0]);
      }
    },
  );
});

it("does not carry a paused snackbar timer into a later notification", async () => {
  const open = ref(false);
  const close = vi.fn(() => {
    open.value = false;
  });
  await hydrate(
    () =>
      h(Snackbar, {
        isVisible: open.value,
        onClose: close,
        autoHideDuration: 600,
        text: "Saved",
        showClose: true,
      }),
    async (root) => {
      open.value = true;
      await settle();
      const dismiss = root.querySelector("button")!;
      dismiss.focus();
      await settle(800);
      expect(close).not.toHaveBeenCalled();
      await click(dismiss, 250);
      expect(close).toHaveBeenCalledTimes(1);
      open.value = true;
      await settle(800);
      expect(close).toHaveBeenCalledTimes(2);
    },
  );
});

it("closes docked results when keyboard focus leaves a suggestion and allows reopening", async () => {
  const results = [
    h(Search.Item, {label: "First"}),
    h(Search.Item, {label: "Second"}),
  ];
  await hydrate(
    () =>
      h("div", [
        h(Search, {layout: "docked", result: results}, () =>
          h(Search.Input as Component),
        ),
        h("button", {id: "after-search"}, "Next"),
      ]),
    async (root) => {
      const input = root.querySelector("input")!;
      const next = root.querySelector<HTMLButtonElement>("#after-search")!;
      const down = (el: HTMLElement) =>
        el.dispatchEvent(
          new KeyboardEvent("keydown", {key: "ArrowDown", bubbles: true}),
        );
      for (let i = 0; i < 2; i++) {
        await click(input);
        const items =
          document.querySelectorAll<HTMLButtonElement>("[data-search-item]");
        down(input);
        down(items[0]);
        expect(document.activeElement).toBe(items[1]);
        next.focus();
        await settle(200);
        expect(document.querySelector("[data-search-item]")).toBeNull();
        expect(document.activeElement).toBe(next);
      }
    },
  );
});

it("keeps rich snackbar content visible and announced once per opening", async () => {
  const open = ref(false);
  const text = h("span", [h(MaterialSymbol, {name: "done"}), "Saved"]);
  await hydrate(
    () => h(Snackbar, {isVisible: open.value, text}),
    async (root) => {
      for (let i = 0; i < 3; i++) {
        open.value = true;
        await settle();
        expect(root.querySelector("[role=status]")?.textContent).toBe(
          "doneSaved",
        );
        expect(
          root.querySelector(".bg-inverse-surface")?.textContent,
        ).toContain("doneSaved");
        open.value = false;
        await settle(260);
        expect(root.querySelector("[role=status]")?.textContent).toBe("");
      }
    },
  );
});
