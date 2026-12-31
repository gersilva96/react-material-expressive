import {createSSRApp, Fragment, h, nextTick, type Component} from "vue";
import {renderToString} from "vue/server-renderer";
import {expect, it, vi} from "vitest";
import {
  Button,
  Dropdown,
  MaterialSymbol,
  Menu,
  OverflowMenu,
  SplitButton,
  ToggleThemeMenu,
} from "../../index";

const examples: [string, Component][] = [
  ["Dropdown", Dropdown],
  ["SplitButton", SplitButton],
  ["OverflowMenu", OverflowMenu],
  ["ToggleThemeMenu", ToggleThemeMenu],
];
it.each(examples)(
  "%s remounts every menu item after hydration and a completed exit",
  async (name, Control) => {
    const choose = vi.fn();
    const app = () =>
      createSSRApp({
        render() {
          const menu = h(Fragment, [
            h(Menu.Item, {
              label: "Profile",
              onClick: choose,
              leftElement: h(MaterialSymbol, {name: "person"}),
            }),
            h(Menu.Item, {label: "Settings"}),
          ]);
          if (Control === ToggleThemeMenu) return h(Control);
          if (Control === SplitButton) return h(Control, {text: "Send", menu});
          return h(Control, {menu}, () => h(Button, {text: "Account"}));
        },
      });
    const root = document.body.appendChild(document.createElement("div"));
    const client = app();
    const errors = vi.spyOn(console, "error");
    const warnings = vi.spyOn(console, "warn");
    vi.useFakeTimers();
    try {
      root.innerHTML = await renderToString(app());
      client.mount(root);
      await vi.advanceTimersByTimeAsync(20);
      for (let i = 0; i < 3; i++) {
        const trigger = root.querySelector<HTMLButtonElement>(
          '[aria-haspopup="menu"]',
        )!;
        trigger.click();
        await nextTick();
        await vi.advanceTimersByTimeAsync(20);
        const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
        expect(trigger.getAttribute("aria-controls")).toBe(menu?.id);
        expect(menu).toBeTruthy();
        const items =
          menu.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]');
        expect(items.length, name + " opening " + (i + 1)).toBe(2);
        expect(document.activeElement).toBe(items[0]);
        if (Control !== ToggleThemeMenu)
          expect(items[0].textContent).toContain("person");
        if (i === 2 && Control !== ToggleThemeMenu) items[0].click();
        else trigger.click();
        await nextTick();
        await vi.advanceTimersByTimeAsync(200);
        expect(document.querySelector('[role="menu"]')).toBeNull();
      }
      if (Control !== ToggleThemeMenu) expect(choose).toHaveBeenCalledTimes(1);
      expect(errors).not.toHaveBeenCalled();
      expect(warnings).not.toHaveBeenCalled();
    } finally {
      client.unmount();
      root.remove();
      vi.useRealTimers();
      vi.restoreAllMocks();
    }
  },
);
