import {mount} from "@vue/test-utils";
import {cloneVNode, createSSRApp, nextTick} from "vue";
import {renderToString} from "vue/server-renderer";
import {expect, it, afterEach, vi, beforeEach} from "vitest";
import {axe} from "jest-axe";
import {examples} from "./publicExamples";
import * as ui from "../index";

beforeEach(() =>
  vi.stubGlobal("matchMedia", (media: string) =>
    Object.assign(new EventTarget(), {media, matches: false}),
  ),
);
afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});
it("covers the public surface", () =>
  expect(Object.keys(examples).sort()).toEqual(Object.keys(ui).sort()));
for (const [name, example] of Object.entries(examples)) {
  it(name + " supports independent server requests", async () => {
    const render = () =>
      renderToString(createSSRApp({render: () => cloneVNode(example)}));
    expect(await render()).toEqual(await render());
  });
  it(name + " mounts independently and has accessible markup", async () => {
    const wrapper = mount(
      {render: () => cloneVNode(example)},
      {attachTo: document.body},
    );
    try {
      await nextTick();
      const results = await axe(document.body, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        },
        rules: {"color-contrast": {enabled: false}},
      });
      expect(
        results.violations.map((v) => [v.id, ...v.nodes.map((n) => n.html)]),
      ).toEqual([]);
    } finally {
      wrapper.unmount();
    }
  });
}
