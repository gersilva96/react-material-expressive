import {usePopoverPosition} from "../components/_usePopoverPosition";
import {mount} from "@vue/test-utils";
import {afterEach, expect, it, vi} from "vitest";
import {h, nextTick, shallowRef, type Component} from "vue";
import * as UI from "../index";

const fruit = ["Apple", "Banana", "Cherry"].map((label) => ({
  label,
  value: label.toLowerCase(),
}));

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

function key(target: Element, key: string, shiftKey = false) {
  const event = new KeyboardEvent("keydown", {
    key,
    shiftKey,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

for (const name of [
  "SelectFilled",
  "SelectOutlined",
  "ComboboxFilled",
  "ComboboxOutlined",
] as const) {
  const editable = name.startsWith("Combobox");
  for (const change of [
    "reorder",
    "remove",
    "disable",
    ...(editable ? ["loading"] : []),
  ]) {
    it(`${name} resolves the active option after ${change} before handling Enter`, async () => {
      const form = document.body.appendChild(document.createElement("form"));
      const onChange = vi.fn();
      const update = vi.fn();
      const wrapper = mount(UI[name] as Component, {
        attachTo: form,
        props: {
          options: fruit,
          label: "Fruit",
          defaultValue: "apple",
          name: "fruit",
          onChange,
          "onUpdate:modelValue": update,
        },
      });
      try {
        const field = wrapper.get('[role="combobox"]');
        await field.trigger("keydown", {key: "ArrowDown"});
        await field.trigger("keydown", {key: "End"});
        const active = () =>
          document.getElementById(
            field.attributes("aria-activedescendant") ?? "",
          );
        expect(active()?.textContent).toContain("Cherry");
        if (change === "loading") await wrapper.setProps({loading: true});
        else
          await wrapper.setProps({
            options:
              change === "reorder"
                ? [fruit[2], fruit[0], fruit[1]]
                : change === "disable"
                  ? [fruit[0], fruit[1], {...fruit[2], disabled: true}]
                  : fruit.slice(0, 2),
          });
        if (change === "reorder") {
          expect(active()?.textContent).toContain("Cherry");
          expect(active()?.closest('[role="listbox"]')?.id).toBe(
            field.attributes("aria-controls"),
          );
        } else
          expect(field.attributes("aria-activedescendant")).toBeUndefined();
        expect(key(field.element, "Enter")).toBe(true);
        await nextTick();
        if (change === "reorder") {
          expect(onChange).toHaveBeenCalledExactlyOnceWith("cherry");
          expect(update).toHaveBeenCalledExactlyOnceWith("cherry");
        } else {
          expect(onChange).not.toHaveBeenCalled();
          expect(update).not.toHaveBeenCalled();
          await wrapper.setProps({options: fruit, loading: false});
          expect(field.attributes("aria-activedescendant")).toBeUndefined();
          await field.trigger("keydown", {key: "Escape"});
          if (editable) expect(key(field.element, "Enter")).toBe(false);
        }
      } finally {
        wrapper.unmount();
      }
    });
  }
}

it.each([
  [0, 0, 1, 0.1, 0.3, 0.1, 0.5, 0.2],
  [1, 0, 1, 0.2, 0.6, 0.1, 0.1, 0.3],
  [1, -1.05, 1, -0.35, 0.15, 0.1, -0.55, -0.25],
  [0, 0, 1, 1e-7, 5e-7, 1e-7, 9e-7, 4e-7],
  [
    0, 4, 4.00000000000001, 4, 4.000000000000004, 1e-15, 4.00000000000001,
    4.000000000000003,
  ],
  [0, 0, 1, 0.1, 0.1 + 0.2, 0.1, 0.5, 0.2],
  [0, 0, 1, 0.1, 0.35, 0.1, 0.5, 0.25],
])(
  "keeps slider handle %i separated on %f to %f with %f / %f",
  async (index, min, max, low, high, step, request, expected) => {
    const onChange = vi.fn();
    const wrapper = mount(UI.SliderDual, {
      props: {min, max, step, defaultValue: {min: low, max: high}, onChange},
    });
    try {
      const handle = wrapper.findAll("input")[index];
      handle.element.value = String(request);
      await handle.trigger("input");
      const pair =
        index === 0 ? {min: expected, max: high} : {min: low, max: expected};
      expect(onChange).toHaveBeenCalledExactlyOnceWith(pair);
      expect(wrapper.emitted("update:modelValue")).toEqual([[pair]]);
      expect(handle.element.value).toBe(String(expected));
    } finally {
      wrapper.unmount();
    }
  },
);

it("shows only the touched range indicator and clears it on cancellation", async () => {
  const w = mount(UI.SliderDual, {
    props: {
      vertical: true,
      labels: {label: "Precio", minimum: "piso", maximum: "techo"},
      defaultValue: {min: 10, max: 80},
    },
  });
  try {
    const fields = w.findAll("input");
    expect(fields.map((i) => i.attributes("aria-label"))).toEqual([
      "Precio piso",
      "Precio techo",
    ]);
    expect(
      fields.every((i) => i.attributes("aria-orientation") === "vertical"),
    ).toBe(true);
    await fields[1].trigger("touchstart");
    expect(w.get(".opacity-100").text()).toBe("80");
    await fields[1].trigger("touchcancel");
    expect(w.find(".opacity-100").exists()).toBe(false);
  } finally {
    w.unmount();
  }
});

it("wraps Tab in a modal, skips disabled, hidden and inert siblings and restores focus", async () => {
  vi.useFakeTimers();
  const opener = document.body.appendChild(document.createElement("button"));
  opener.focus();
  const onClose = vi.fn();
  const w = mount(UI.Dialog, {
    attachTo: document.body,
    props: {isVisible: true, label: "Save", onClose},
    slots: {
      default: () => [
        h("button", {disabled: true}, "Disabled"),
        h("button", {id: "first"}, "First"),
        h("button", {id: "last"}, "Last"),
        h("div", {hidden: true}, h("button", "Hidden")),
        h("div", {inert: true}, h("button", "Inert")),
        h("button", {tabindex: -1}, "Roving"),
      ],
    },
  });
  try {
    await nextTick();
    const first = document.getElementById("first")!,
      last = document.getElementById("last")!;
    last.focus();
    expect(key(last, "Tab")).toBe(true);
    expect(document.activeElement).toBe(first);
    expect(key(first, "Tab", true)).toBe(true);
    expect(document.activeElement).toBe(last);
    key(last, "Escape");
    expect(onClose).toHaveBeenCalledTimes(1);
    await w.setProps({isVisible: false});
    await vi.advanceTimersByTimeAsync(160);
    await nextTick();
    expect(document.activeElement).toBe(opener);
  } finally {
    w.unmount();
  }
});

it("repositions an open popover on scroll and unregisters listeners and observers", async () => {
  const anchor = document.createElement("button"),
    popup = document.createElement("div");
  const trigger = shallowRef<HTMLElement | null>(anchor),
    floating = shallowRef<HTMLElement | null>(popup);
  let top = 30;
  const bounds = vi
    .spyOn(anchor, "getBoundingClientRect")
    .mockImplementation(() => new DOMRect(24, top, 120, 40));
  vi.spyOn(popup, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 96, 110),
  );
  const disconnect = vi.fn(),
    observe = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = observe;
      disconnect = disconnect;
    },
  );
  const w = mount({
    setup() {
      const read = usePopoverPosition();
      return () =>
        h(
          "div",
          JSON.stringify(
            read(trigger, floating, true, {gap: 4, matchWidth: true}),
          ),
        );
    },
  });
  try {
    await nextTick();
    expect(JSON.parse(w.text())).toMatchObject({
      left: 24,
      top: 74,
      width: 120,
      flippedVertically: false,
    });
    expect(observe).toHaveBeenCalledWith(anchor);
    expect(observe).toHaveBeenCalledWith(popup);
    top = window.innerHeight - 54;
    window.dispatchEvent(new Event("scroll"));
    await nextTick();
    expect(JSON.parse(w.text())).toMatchObject({
      left: 24,
      top: top - 114,
      flippedVertically: true,
    });
  } finally {
    w.unmount();
  }
  expect(disconnect).toHaveBeenCalled();
  bounds.mockClear();
  window.dispatchEvent(new Event("resize"));
  window.dispatchEvent(new Event("scroll"));
  expect(bounds).not.toHaveBeenCalled();
});

it("only exposes a named table scroll stop while its content overflows", async () => {
  vi.stubGlobal("ResizeObserver", undefined);
  const w = mount(UI.Table, {props: {labels: {scrollArea: "Más columnas"}}});
  try {
    const table = w.get("table").element.parentElement!;
    let width = 120;
    Object.defineProperties(table, {
      scrollWidth: {get: () => width},
      clientWidth: {value: 140},
    });
    const resize = async () => {
      window.dispatchEvent(new Event("resize"));
      await nextTick();
    };
    await resize();
    expect(table.hasAttribute("tabindex")).toBe(false);
    width = 280;
    await resize();
    expect(table.tabIndex).toBe(0);
    expect(table.getAttribute("aria-label")).toBe("Más columnas");
    width = 125;
    await resize();
    expect(table.hasAttribute("tabindex")).toBe(false);
    expect(table.hasAttribute("aria-label")).toBe(false);
  } finally {
    w.unmount();
  }
});

for (const [name, Sheet] of Object.entries({
  BottomSheet: UI.BottomSheet,
  SideSheet: UI.SideSheet,
})) {
  it(`keeps a standard ${name} inline without trapping focus or Escape`, async () => {
    const close = vi.fn();
    const w = mount(Sheet as Component, {
      attachTo: document.body,
      props: {
        variant: "standard",
        isVisible: true,
        onClose: close,
        label: "Panel",
      },
      slots: {default: () => h("button", "Action")},
    });
    try {
      expect(w.find("[aria-modal]").exists()).toBe(false);
      expect(w.get("button").text()).toBe("Action");
      expect(document.body.style.overflow).not.toBe("hidden");
      expect(key(w.element, "Escape")).toBe(false);
      expect(key(w.element, "Tab")).toBe(false);
      expect(close).not.toHaveBeenCalled();
    } finally {
      w.unmount();
    }
  });
}

it("keeps identical tab IDs local to their own list", async () => {
  const tabs = [
    {id: "home", header: "Home", content: "One"},
    {id: "help", header: "Help", content: "Two"},
  ];
  const w = mount(
    {
      render: () =>
        h("div", [h(UI.TabsPrimary, {tabs}), h(UI.TabsSecondary, {tabs})]),
    },
    {attachTo: document.body},
  );
  try {
    const controls = w.findAll("[role=tab]");
    expect(new Set(controls.map((t) => t.element.id)).size).toBe(4);
    expect(
      new Set(
        w
          .findAll('[role=tab][aria-selected="true"]')
          .map((t) => t.attributes("aria-controls")),
      ).size,
    ).toBe(2);
    await controls[3].trigger("click");
    expect(w.findAll("[role=tabpanel]").map((t) => t.text())).toEqual([
      "One",
      "Two",
    ]);
    for (const p of w.findAll("[role=tabpanel]"))
      expect(
        document
          .getElementById(p.attributes("aria-labelledby")!)
          ?.getAttribute("aria-selected"),
      ).toBe("true");
  } finally {
    w.unmount();
  }
});

it("preserves a tooltip trigger's original description", async () => {
  const w = mount(UI.Tooltip, {
    attachTo: document.body,
    props: {text: "More info"},
    slots: {
      default: () => h("button", {"aria-describedby": "hint"}, "Details"),
    },
  });
  try {
    const ids = w.get("button").attributes("aria-describedby")?.split(" ");
    expect(ids).toContain("hint");
    expect(ids).toContain(w.get('[role="tooltip"]').element.id);
  } finally {
    w.unmount();
  }
});

it("provides a named, localized clear action and restores input focus", async () => {
  const onClear = vi.fn();
  const w = mount(UI.SearchInput, {
    attachTo: document.body,
    props: {
      clearable: true,
      defaultValue: "Menu",
      onClear,
      labels: {placeholder: "Buscar", clear: "Borrar"},
    },
  });
  try {
    const field = w.get("input");
    expect(field.attributes("aria-label")).toBe("Buscar");
    await w.get('button[aria-label="Borrar"]').trigger("click");
    expect(field.element.value).toBe("");
    expect(document.activeElement).toBe(field.element);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(w.find("button").exists()).toBe(false);
  } finally {
    w.unmount();
  }
});

it("moves through finite wheel values, switches to editing, and rejects unlisted entries", async () => {
  const onChange = vi.fn();
  const w = mount(UI.ScrollField, {
    attachTo: document.body,
    props: {
      values: [1, 2, 3],
      defaultValue: 1,
      onChange,
      labels: {label: "Día", error: "Inválido"},
    },
  });
  try {
    const spin = w.get("[role=spinbutton]");
    expect(spin.attributes("aria-label")).toBe("Día");
    await spin.trigger("keydown", {key: "ArrowDown"});
    expect(onChange).toHaveBeenCalledExactlyOnceWith(2);
    await spin.trigger("keydown", {key: "End"});
    expect(spin.attributes("aria-valuenow")).toBe("3");
    await spin.trigger("keydown", {key: "ArrowDown"});
    expect(spin.attributes("aria-valuenow")).toBe("3");
    await spin.trigger("keydown", {key: "Enter"});
    const input = w.get("input");
    expect(document.activeElement).toBe(input.element);
    await input.setValue("9");
    expect(input.attributes("aria-invalid")).toBe("true");
    expect(w.get("[role=alert]").text()).toBe("Inválido");
    await input.setValue("1");
    await input.trigger("keydown", {key: "Enter"});
    await nextTick();
    expect(w.get("[role=spinbutton]").attributes("aria-valuenow")).toBe("1");
    expect(document.activeElement).toBe(w.get("[role=spinbutton]").element);
  } finally {
    w.unmount();
  }
});

it("exposes native mixed and disabled states and uses contextual text elements", () => {
  const mixed = mount(UI.Checkbox, {
    props: {label: "All", indeterminate: true, disabled: true},
  });
  const title = mount(UI.TextElement, {
    props: {title: "Title", titleAs: "h4", class: "custom"},
  });
  const multiple = mount(UI.TextElement, {
    props: {as: "section", title: "Title", body: "Details", class: "custom"},
  });
  try {
    expect(mixed.get("input").element.indeterminate).toBe(true);
    expect(mixed.get("input").element.disabled).toBe(true);
    expect(title.element.matches("h4.custom")).toBe(true);
    expect(multiple.element.matches("section.custom")).toBe(true);
    expect(multiple.get("h2").text()).toBe("Title");
    expect(multiple.get("p").text()).toBe("Details");
  } finally {
    mixed.unmount();
    title.unmount();
    multiple.unmount();
  }
});

it.each(["primary", "secondary", "tertiary"] as const)(
  "separates solid and container colors for %s floating actions",
  (variant) => {
    for (const Control of [UI.FAB, UI.ExtendedFAB]) {
      for (const solid of [true, false]) {
        const w = mount(Control as Component, {
          props: {variant, solid, "aria-label": "Create", icon: h("span", "+")},
        });
        try {
          const button = w.get("button");
          expect(button.attributes("type")).toBe("button");
          expect(button.attributes("solid")).toBeUndefined();
          expect(button.classes()).toContain(solid ? "bg-" + variant : variant);
          if (solid) expect(button.classes()).toContain("text-on-" + variant);
        } finally {
          w.unmount();
        }
      }
    }
  },
);

it("keeps an icon-only navigation item named and marks just the matching path", () => {
  const w = mount(UI.NavigationBar, {
    slots: {
      default: () =>
        ["/home", "/archive"].map((href) =>
          h(UI.NavigationBar.Item, {
            href,
            currentPath: "/archive",
            "aria-label": href.slice(1),
            icon: h("span", "+"),
          }),
        ),
    },
  });
  try {
    const links = w.findAll("a");
    expect(links.map((link) => link.attributes("aria-label"))).toEqual([
      "home",
      "archive",
    ]);
    expect(links.map((link) => link.attributes("aria-current"))).toEqual([
      undefined,
      "page",
    ]);
  } finally {
    w.unmount();
  }
});

it("keeps secondary list actions outside the expandable trigger", async () => {
  const w = mount(UI.List, {
    attachTo: document.body,
    slots: {
      default: () =>
        h(UI.List.Item, {
          headline: "Drafts",
          details: h("span", "Mail"),
          actions: h("button", "Star"),
        }),
    },
  });
  try {
    const [trigger, action] = w.findAll("button");
    expect(trigger.element.contains(action.element)).toBe(false);
    expect(trigger.element.tabIndex).toBe(0);
    expect(action.element.tabIndex).toBe(-1);
    trigger.element.focus();
    await trigger.trigger("keydown", {key: "ArrowRight"});
    expect(document.activeElement).toBe(action.element);
    await trigger.trigger("click");
    expect(trigger.attributes("aria-expanded")).toBe("true");
    expect(
      document.getElementById(trigger.attributes("aria-controls")!)
        ?.textContent,
    ).toContain("Mail");
  } finally {
    w.unmount();
  }
});

it("keeps disabled menu commands focusable but never invokes them", async () => {
  const action = vi.fn(),
    close = vi.fn();
  const w = mount(UI.Menu, {
    attachTo: document.body,
    props: {onClose: close},
    slots: {
      default: () => [
        h(UI.Menu.Item, {label: "Open", disabled: true, onClick: action}),
        h(UI.Menu.Item, {label: "Share"}),
      ],
    },
  });
  try {
    await nextTick();
    const [disabled, enabled] = w.findAll("[role=menuitem]");
    expect(disabled.attributes("aria-disabled")).toBe("true");
    (disabled.element as HTMLElement).focus();
    await disabled.trigger("click");
    expect(action).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    await disabled.trigger("keydown", {key: "ArrowDown"});
    expect(document.activeElement).toBe(enabled.element);
  } finally {
    w.unmount();
  }
});

it("operates the localized 24-hour dial with the keyboard and commits only on confirmation", async () => {
  const onConfirm = vi.fn();
  const w = mount(UI.TimePicker, {
    attachTo: document.body,
    props: {
      value: {hours: 10, minutes: 30},
      hourCycle: 24,
      isVisible: true,
      onConfirm,
      onClose: vi.fn(),
      labels: {
        hour: "Hora",
        minute: "Minuto",
        supporting: "Elegir hora",
        confirm: "Aceptar",
      },
    },
  });
  try {
    await nextTick();
    const dial = w.get("[role=slider]");
    expect(dial.attributes("aria-label")).toBe("Hora");
    expect(dial.attributes("aria-valuenow")).toBe("10");
    await dial.trigger("keydown", {key: "ArrowRight"});
    await dial.trigger("keydown", {key: "Enter"});
    const minutes = w.get("[role=slider]");
    expect(minutes.attributes("aria-label")).toBe("Minuto");
    await minutes.trigger("keydown", {key: "ArrowRight"});
    expect(onConfirm).not.toHaveBeenCalled();
    await w
      .findAll("button")
      .find((n) => n.text() === "Aceptar")!
      .trigger("click");
    expect(onConfirm).toHaveBeenCalledExactlyOnceWith({hours: 11, minutes: 31});
  } finally {
    w.unmount();
  }
});

for (const name of [
  "InputFilled",
  "InputOutlined",
  "TextFieldFilled",
  "TextFieldOutlined",
] as const) {
  it(`${name} associates the label and errors with the input`, async () => {
    const Input = UI[name];
    const w = mount(Input as Component, {
      attachTo: document.body,
      props: {
        label: "Correo",
        error: true,
        errorText: "Revisá el valor",
        supportingText: "Ayuda",
      },
    });
    try {
      const field = w.get("input, textarea");
      expect(w.get("label[for]").attributes("for")).toBe(
        field.attributes("id"),
      );
      expect(w.get("label[for]").text()).toBe("Correo");
      expect(field.attributes("aria-invalid")).toBe("true");
      const description = () =>
        field
          .attributes("aria-describedby")
          ?.split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent)
          .join(" ");
      expect(description()).toContain("Revisá el valor");
      await w.setProps({error: false});
      expect(description()).toContain("Ayuda");
    } finally {
      w.unmount();
    }
  });
}
