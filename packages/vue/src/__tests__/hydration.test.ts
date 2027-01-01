import {createSSRApp, h, nextTick, ref, type Component} from "vue";
import {renderToString} from "vue/server-renderer";
import {it, expect, vi} from "vitest";
import {
  InputFilled,
  Button,
  Dialog,
  DatePicker,
  DateRangePicker,
} from "../index";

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

it("hydrates date controls across server and browser locales, then localizes the defaults", async () => {
  const native = Intl.DateTimeFormat;
  let language = "en-US";
  const intl = Object.create(Intl);
  intl.DateTimeFormat = class extends native {
    constructor(locale?: string, options?: Intl.DateTimeFormatOptions) {
      super(locale ?? language, options);
    }
  };
  vi.stubGlobal("Intl", intl);
  const warnings = vi.spyOn(console, "warn").mockImplementation(() => {});
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  const root = document.body.appendChild(document.createElement("div"));
  const value = new Date(2026, 10, 12);
  const create = () =>
    createSSRApp({
      render: () =>
        h("main", [
          h(DatePicker.Docked as Component, {label: "Day", value}),
          h(DatePicker.Docked as Component, {
            label: "US",
            locale: "en-US",
            value,
          }),
          h(DatePicker as Component, {
            isVisible: true,
            value,
            onClose: () => {},
          }),
          h(DateRangePicker as Component, {
            isVisible: true,
            value: [value, null],
            onClose: () => {},
          }),
        ]),
    });
  const client = create();
  try {
    root.innerHTML = await renderToString(create());
    const inputs = root.querySelectorAll("input");
    expect(inputs[0].placeholder).toBe("MM/DD/YYYY");
    language = "es-AR";
    client.mount(root);
    await nextTick();
    expect(root.querySelector("input")).toBe(inputs[0]);
    expect(inputs[0].placeholder).toBe("DD/MM/YYYY");
    expect(inputs[1].placeholder).toBe("MM/DD/YYYY");
    expect(document.body.textContent?.toLowerCase()).toContain("noviembre");
    expect(
      [...warnings.mock.calls, ...errors.mock.calls].map((c) => String(c[0])),
    ).toEqual([]);
  } finally {
    client.unmount();
    root.remove();
    vi.unstubAllGlobals();
    warnings.mockRestore();
    errors.mockRestore();
  }
});
