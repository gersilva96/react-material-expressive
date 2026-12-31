import {createSSRApp, h, nextTick, ref, type Component} from "vue";
import {renderToString} from "vue/server-renderer";
import {it, expect, vi} from "vitest";
import {InputFilled, Button, Dialog} from "../index";

it("hydrates stable input labels and operates a dialog from the client", async () => {
  const warnings = vi.spyOn(console, "warn").mockImplementation(() => {});
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  const root = document.body.appendChild(document.createElement("div"));
  const app = () =>
    createSSRApp({
      setup() {
        const open = ref(false);
        return () =>
          h("main", [
            h(InputFilled as Component, {label: "City", defaultValue: "Salta"}),
            h(Button, {text: "Open", onClick: () => (open.value = true)}),
            h(
              Dialog,
              {
                open: open.value,
                "onUpdate:open": (v: boolean) => (open.value = v),
                label: "Message",
              },
              () => "Done",
            ),
          ]);
      },
    });
  const client = app();
  try {
    root.innerHTML = await renderToString(app());
    const input = root.querySelector("input");
    client.mount(root);
    expect(root.querySelector("input")).toBe(input);
    expect(root.querySelector<HTMLLabelElement>("label[for]")?.htmlFor).toBe(
      input?.id,
    );
    root.querySelector("button")?.click();
    await nextTick();
    expect(root.querySelector('[role="dialog"]')?.textContent).toContain(
      "Done",
    );
    expect([...warnings.mock.calls, ...errors.mock.calls]).toEqual([]);
  } finally {
    client.unmount();
    root.remove();
    warnings.mockRestore();
    errors.mockRestore();
  }
});
