import {mount} from "@vue/test-utils";
import {expect, it} from "vitest";
import {Progress} from "./Progress";

it.each([false, true])(
  "keeps the wavy stroke round at the selected thickness (indeterminate %s)",
  (indeterminate) => {
    const wrapper = mount(Progress, {
      props: {value: 42, thickness: 8, wavy: true, indeterminate},
    });
    const waves = wrapper.findAll("path.waveSeg");
    expect(waves).toHaveLength(indeterminate ? 2 : 1);
    for (const wave of waves) {
      expect(wave.attributes("stroke-linecap")).toBe("round");
      expect(wave.attributes("stroke-width")).toBe("8");
    }
    wrapper.unmount();
  },
);
