import {mount} from "@vue/test-utils";
import {expect, it} from "vitest";
import {ToggleTheme} from "./ToggleTheme";
import {ToggleThemeMenu} from "./ToggleThemeMenu";

for (const control of [ToggleTheme, ToggleThemeMenu]) {
  it("uses one text run for CSS capitalization", () => {
    const wrapper = mount(control, {
      props: {label: true, labels: {name: "appearance"}},
    });
    const label = wrapper.get("p").element;
    expect(label.textContent).toBe("light appearance");
    expect(label.childNodes.length).toBe(1);
    wrapper.unmount();
  });
}
