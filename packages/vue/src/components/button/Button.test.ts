import {mount} from "@vue/test-utils";
import {h, createSSRApp} from "vue";
import {renderToString} from "vue/server-renderer";
import {axe} from "jest-axe";
import {expect, it, vi} from "vitest";
import {Button, Icon, MaterialSymbol} from "../../index";

it("renders a slotted symbol and forwards exactly one native activation", async () => {
  const click = vi.fn();
  const wrapper = mount(Button, {
    attrs: {onClick: click},
    props: {selected: false},
    slots: {
      default: () => "Accept",
      iconLeft: () => h(MaterialSymbol, {name: "done"}),
    },
  });
  expect(wrapper.findComponent(Icon).exists()).toBe(true);
  expect(wrapper.get("[aria-hidden=true]").text()).toBe("done");
  expect(wrapper.attributes("type")).toBe("button");
  expect(wrapper.attributes("aria-pressed")).toBe("false");
  await wrapper.trigger("click");
  await wrapper.setProps({disabled: true});
  await wrapper.trigger("click");
  expect(click).toHaveBeenCalledTimes(1);
  expect((await axe(wrapper.element)).violations).toEqual([]);
  wrapper.unmount();
});
it("removes the delegated listener after the last host unmounts", () => {
  const remove = vi.spyOn(document, "removeEventListener");
  const a = mount(Button),
    b = mount(Button);
  a.unmount();
  expect(remove).not.toHaveBeenCalledWith("pointerdown", expect.any(Function));
  b.unmount();
  expect(remove).toHaveBeenCalledWith("pointerdown", expect.any(Function));
  remove.mockRestore();
});
for (const variant of [
  "filled",
  "tonal",
  "elevated",
  "outlined",
  "text",
] as const) {
  it("renders " + variant + " in independent SSR apps", async () => {
    const render = () =>
      renderToString(
        createSSRApp({
          render: () =>
            h(Button, {variant, selected: true, size: "m", text: "Go"}),
        }),
      );
    const html = await render();
    expect(html).toBe(await render());
    expect(html).toContain(variant);
    expect(html.includes("aria-pressed")).toBe(variant !== "text");
    expect(html).toContain("Go");
  });
}
