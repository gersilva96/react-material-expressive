import {mount} from "@vue/test-utils";
import {h, nextTick, type Component} from "vue";
import {it, expect, afterEach, vi} from "vitest";
import * as UI from "../index";
const options = ["Apple", "Banana", "Cherry"].map((label) => ({
  label,
  value: label.toLowerCase(),
}));
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

for (const Control of [UI.ComboboxFilled, UI.ComboboxOutlined]) {
  for (const [key, expected] of [
    ["ArrowUp", "cherry"],
    ["ArrowDown", "apple"],
  ]) {
    it("keeps a query independent from selection on " + key, async () => {
      const update = vi.fn(),
        inputChange = vi.fn();
      const wrapper = mount(Control, {
        attachTo: document.body,
        props: {
          options,
          label: "Fruit",
          modelValue: "",
          "onUpdate:modelValue": update,
          onInputChange: inputChange,
        },
      });
      try {
        const input = wrapper.get("input");
        await input.setValue("x");
        expect(inputChange).toHaveBeenCalledExactlyOnceWith("x");
        await input.trigger("keydown", {key});
        expect(update).not.toHaveBeenCalled();
        const id = input.attributes("aria-activedescendant");
        expect(
          document.getElementById(id ?? "")?.textContent?.toLowerCase(),
        ).toContain(expected);
        await input.trigger("keydown", {key: "Enter"});
        expect(update).toHaveBeenCalledExactlyOnceWith(expected);
        expect(wrapper.emitted("update:modelValue")).toEqual([[expected]]);
        expect(input.element.value).toBe("");
      } finally {
        wrapper.unmount();
      }
    });
  }
}
const variants = [
  UI.SelectFilled as Component,
  UI.SelectOutlined as Component,
  UI.ComboboxFilled as Component,
  UI.ComboboxOutlined as Component,
];
for (const Control of variants) {
  it("preserves option identity and discards a disabled highlight", async () => {
    const update = vi.fn();
    const wrapper = mount(Control as Component, {
      attachTo: document.body,
      props: {options, label: "Fruit", "onUpdate:modelValue": update},
    });
    try {
      const input = wrapper.get('[role="combobox"]');
      for (const key of ["ArrowDown", "End"])
        await input.trigger("keydown", {key});
      await wrapper.setProps({options: [options[2], options[0], options[1]]});
      expect(
        document.getElementById(input.attributes("aria-activedescendant") ?? "")
          ?.textContent,
      ).toContain("Cherry");
      await wrapper.setProps({
        options: [{...options[2], disabled: true}, options[0]],
      });
      await input.trigger("keydown", {key: "Enter"});
      expect(input.attributes("aria-activedescendant")).toBeUndefined();
      expect(update).not.toHaveBeenCalled();
    } finally {
      wrapper.unmount();
    }
  });
}
it("keeps range handles apart at decimal steps", async () => {
  const update = vi.fn();
  const wrapper = mount(UI.SliderDual, {
    props: {
      min: 0,
      max: 1,
      step: 0.1,
      modelValue: {min: 0.1, max: 0.3},
      "onUpdate:modelValue": update,
    },
  });
  const input = wrapper.get("input");
  input.element.value = "0.9";
  await input.trigger("input");
  expect(update).toHaveBeenCalledExactlyOnceWith({min: 0.2, max: 0.3});
  expect(input.element.value).toBe("0.1");
  wrapper.unmount();
});
it("returns a controlled native field to its supplied empty string", async () => {
  const wrapper = mount(UI.InputOutlined, {
    props: {modelValue: "", label: "Name"},
  });
  const input = wrapper.get("input");
  await input.setValue("Ada");
  await nextTick();
  expect(input.element.value).toBe("");
  expect(wrapper.emitted("update:modelValue")).toEqual([["Ada"]]);
  wrapper.unmount();
});
it("keeps a false checked state and separate native value", async () => {
  const wrapper = mount(UI.Switch, {
    props: {checked: false, value: "yes", label: "Enable"},
  });
  const input = wrapper.get("input");
  await input.setValue(true);
  expect(input.element.checked).toBe(false);
  expect(input.element.value).toBe("yes");
  expect(wrapper.emitted("update:checked")).toEqual([[true]]);
  wrapper.unmount();
});
it("opens a portal, focuses its first item and returns to the trigger", async () => {
  const wrapper = mount(UI.Dropdown, {
    attachTo: document.body,
    slots: {
      default: () => h(UI.Button, {text: "Open"}),
      menu: () => h(UI.Dropdown.Item, {label: "Save"}),
    },
  });
  try {
    const button = wrapper.get("button");
    await button.trigger("click");
    await nextTick();
    expect(button.attributes("aria-expanded")).toBe("true");
    expect(document.activeElement?.getAttribute("role")).toBe("menuitem");
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", {key: "Escape", bubbles: true}),
    );
    await nextTick();
    expect(document.activeElement).toBe(button.element);
  } finally {
    wrapper.unmount();
  }
  expect(document.querySelector('[role="menu"]')).toBeNull();
});
it("transfers focus and the scroll lock when a lower modal unmounts", async () => {
  const trigger = document.body.appendChild(document.createElement("button"));
  trigger.focus();
  const first = mount(UI.Dialog, {
    attachTo: document.body,
    props: {isVisible: true, onClose: vi.fn(), label: "First"},
  });
  const close = vi.fn();
  const second = mount(UI.Dialog, {
    attachTo: document.body,
    props: {isVisible: true, onClose: close, label: "Second"},
  });
  first.unmount();
  expect(document.body.style.overflow).toBe("hidden");
  document.dispatchEvent(
    new KeyboardEvent("keydown", {key: "Escape", bubbles: true}),
  );
  expect(close).toHaveBeenCalledOnce();
  second.unmount();
  expect(document.activeElement).toBe(trigger);
  expect(document.body.style.overflow).toBe("");
});
it("preserves mapped chip slots and one roving entry", () => {
  const wrapper = mount(UI.Chips.Group, {
    slots: {
      default: () =>
        ["One", "Two"].map((text) => h(UI.Chips, {text, key: text})),
    },
  });
  expect(wrapper.findAll("button").map((el) => el.text())).toEqual([
    "One",
    "Two",
  ]);
  expect(wrapper.findAll("button").map((el) => el.element.tabIndex)).toEqual([
    0, -1,
  ]);
  wrapper.unmount();
});
it("retains media and accessible position labels in carousel slots", () => {
  const wrapper = mount(UI.Carousel, {
    slots: {
      default: () =>
        ["Day", "Night"].map((label) =>
          h(UI.Carousel.Item, {label, key: label}, () => h("span", label)),
        ),
    },
  });
  expect(wrapper.findAll("li").map((el) => el.text())).toEqual([
    "Day",
    "Night",
  ]);
  expect(wrapper.get('[role="group"]').attributes("aria-label")).toContain(
    "1/2",
  );
  wrapper.unmount();
});
it("retains one search input while filtering, closing and refocusing", async () => {
  const wrapper = mount(UI.Search, {
    attachTo: document.body,
    props: {layout: "full-screen"},
    slots: {
      default: () => h(UI.Search.Input as Component, {clearable: true}),
      result: () => h(UI.Search.Item, {label: "Result"}),
    },
  });
  const field = wrapper.get("input");
  try {
    field.element.focus();
    await nextTick();
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true);
    expect(wrapper.get("input").element).toBe(field.element);
    await field.trigger("keydown", {key: "Escape"});
    await nextTick();
    expect(document.activeElement).toBe(field.element);
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
  } finally {
    wrapper.unmount();
  }
});
it("restores a zero slider when an update is declined", async () => {
  const wrapper = mount(UI.Slider, {props: {modelValue: 0}});
  const input = wrapper.get("input");
  input.element.value = "25";
  await input.trigger("input");
  expect(input.element.value).toBe("0");
  expect(wrapper.emitted("update:modelValue")).toEqual([[25]]);
  wrapper.unmount();
});
it("changes the active tab by keyboard, skipping disabled tabs", async () => {
  const wrapper = mount(UI.TabsPrimary, {
    attachTo: document.body,
    props: {
      tabs: [
        {id: "a", header: "A"},
        {id: "b", header: "B", disabled: true},
        {id: "c", header: "C"},
      ],
    },
  });
  const tabs = wrapper.findAll("button");
  tabs[0].element.focus();
  await tabs[0].trigger("keydown", {key: "ArrowRight"});
  expect(document.activeElement).toBe(tabs[2].element);
  expect(wrapper.emitted("update:selected")).toEqual([["c"]]);
  wrapper.unmount();
});
it("validates a docked date before blur without committing an invalid draft", async () => {
  const form = document.body.appendChild(document.createElement("form"));
  const wrapper = mount(UI.DatePicker.Docked, {
    attachTo: form,
    props: {modelValue: null, locale: "en-US"},
  });
  const field = wrapper.get("input");
  await field.setValue("not a date");
  expect(form.checkValidity()).toBe(false);
  expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  await field.setValue("02/29/2024");
  expect(form.checkValidity()).toBe(true);
  await field.trigger("blur");
  expect(wrapper.emitted("update:modelValue")).toEqual([
    [new Date(2024, 1, 29)],
  ]);
  wrapper.unmount();
});

it("keeps a nested dialog on top even when both mount together", async () => {
  const trigger = document.body.appendChild(document.createElement("button"));
  trigger.focus();
  const outer = vi.fn(),
    inner = vi.fn();
  const wrapper = mount(UI.Dialog, {
    attachTo: document.body,
    props: {isVisible: true, onClose: outer, label: "Parent"},
    slots: {
      default: () =>
        h(UI.Dialog, {isVisible: true, onClose: inner, label: "Child"}),
    },
  });
  try {
    await nextTick();
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(inner).toHaveBeenCalledOnce();
    expect(outer).not.toHaveBeenCalled();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Child");
  } finally {
    wrapper.unmount();
  }
  expect(document.activeElement).toBe(trigger);
});

it("restores a controlled radio group if the parent ignores a selection", async () => {
  const wrapper = mount(
    {
      render: () =>
        h(
          "form",
          ["First", "Second"].map((label, i) =>
            h(UI.Radio as Component, {
              name: "choice",
              label,
              checked: i === 0,
              value: label,
            }),
          ),
        ),
    },
    {attachTo: document.body},
  );
  const inputs = wrapper.findAll("input");
  inputs[1].element.click();
  await nextTick();
  expect(inputs.map((input) => input.element.checked)).toEqual([true, false]);
  wrapper.unmount();
});

it("preserves the native boolean shorthand for a controlled checkbox", async () => {
  const wrapper = mount(UI.Checkbox, {
    attachTo: document.body,
    attrs: {checked: "", label: "Enable"},
  });
  const input = wrapper.get("input");
  input.element.click();
  await nextTick();
  expect(input.element.checked).toBe(true);
  wrapper.unmount();
});

it("retains the selected label when the parent rejects a clear", async () => {
  const wrapper = mount(UI.ComboboxFilled, {
    attachTo: document.body,
    props: {options, modelValue: "apple", label: "Fruit", name: "fruit"},
  });
  await wrapper.get("button").trigger("click");
  expect(
    wrapper.get('input[type="hidden"]').element.getAttribute("value"),
  ).toBe("apple");
  expect(wrapper.get("input").element.value).toBe("Apple");
  wrapper.unmount();
});

it("closes a docked calendar after tabbing outside of its container", async () => {
  const wrapper = mount(UI.DatePicker.Docked, {
    attachTo: document.body,
    props: {locale: "en-US"},
  });
  const trigger = wrapper.get('button[aria-haspopup="dialog"]');
  await trigger.trigger("click");
  const other = document.body.appendChild(document.createElement("button"));
  expect(trigger.attributes("aria-expanded")).toBe("true");
  (trigger.element as HTMLButtonElement).focus();
  other.focus();
  await nextTick();
  expect(trigger.attributes("aria-expanded")).toBe("false");
  wrapper.unmount();
});

it("keeps the native default radio selected until a peer is activated", async () => {
  const form = document.body.appendChild(document.createElement("form"));
  const wrapper = mount(
    {
      render: () =>
        h(
          "div",
          ["Small", "Large"].map((label, i) =>
            h(UI.Radio as Component, {
              name: "size",
              label,
              value: label,
              defaultChecked: i === 0,
            }),
          ),
        ),
    },
    {attachTo: form},
  );
  const inputs = wrapper.findAll("input");
  try {
    expect(inputs.map((input) => input.element.checked)).toEqual([true, false]);
    expect(new FormData(form).get("size")).toBe("Small");
    inputs[1].element.click();
    await nextTick();
    expect(new FormData(form).get("size")).toBe("Large");
    form.reset();
    expect(new FormData(form).get("size")).toBe("Small");
  } finally {
    wrapper.unmount();
  }
});
