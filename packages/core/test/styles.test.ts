import {readFileSync} from "node:fs";
import {describe, expect, it} from "vitest";

const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");

// The overlay stacking scale, in ascending paint order. Guards against an
// accidental reorder or a missing token (jsdom can't verify z-index visually).
const OVERLAY_TOKENS = [
  "--md-sys-z-base",
  "--md-sys-z-raised",
  "--md-sys-z-sticky",
  "--md-sys-z-dropdown",
  "--md-sys-z-menu",
  "--md-sys-z-tooltip",
  "--md-sys-z-modal",
  "--md-sys-z-snackbar",
];

describe("z-index token scale", () => {
  it("defines every overlay stacking token", () => {
    for (const token of OVERLAY_TOKENS) {
      expect(css, `missing ${token}`).toContain(`${token}:`);
    }
  });

  it("orders the overlay scale strictly increasing", () => {
    const values = OVERLAY_TOKENS.map((token) => {
      const match = css.match(new RegExp(`${token}:\\s*(-?\\d+)`));
      expect(match, `missing value for ${token}`).not.toBeNull();
      return Number(match![1]);
    });
    for (let i = 1; i < values.length; i += 1) {
      expect(
        values[i],
        `${OVERLAY_TOKENS[i]} must sit above ${OVERLAY_TOKENS[i - 1]}`,
      ).toBeGreaterThan(values[i - 1]);
    }
  });
});

describe("NavigationRail items scroll region", () => {
  it("makes .railItems a flexible region that scrolls only on overflow", () => {
    const rule = css.match(/\.railItems\s*\{([\s\S]*?)\}/);
    expect(rule, "missing .railItems rule").not.toBeNull();
    const apply = rule![1].match(/@apply[^;]*;/);
    expect(apply, "missing @apply in .railItems").not.toBeNull();
    // flex-1 + min-h-0 make it the sole flexible region; overflow-y-auto then
    // only shows a scrollbar when the destinations genuinely overflow.
    expect(apply![0]).toContain("flex-1");
    expect(apply![0]).toContain("min-h-0");
    expect(apply![0]).toContain("overflow-y-auto");
  });
});

// WCAG 2.2 SC 1.4.6. Test the shipped sRGB tokens without rounding
// intermediate values. Component state and layout still need browser checks.
function luminance(block: string, role: string) {
  const value = block.match(
    new RegExp(`--md-sys-color-${role}:\\s*rgb\\((\\d+) (\\d+) (\\d+)\\)`),
  );
  if (!value) throw new Error(`Missing sRGB role: ${role}`);
  const [r, g, b] = value.slice(1).map((part) => {
    const channel = Number(part) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

describe.each([
  ["light", /:root\s*\{([^}]+)\}/],
  ["dark", /\[data-theme="dark"\]\s*\{([^}]+)\}/],
] as const)("%s theme enhanced text contrast", (_, selector) => {
  const block = css.match(selector)![1];
  it.each([
    ["badge", "on-error", "error", 7],
    ["link", "primary", "surface", 7],
    ["filled primary action", "on-primary", "primary", 7],
    ["error label", "error", "error-container", 7],
    ["error message", "error", "surface", 7],
    ["unselected wheel value", "outline", "surface-container-lowest", 4.5],
    ["selected wheel value", "on-surface", "surface-container-lowest", 4.5],
    ["focused wheel value", "primary", "surface-container-lowest", 4.5],
  ] as const)(
    "%s meets its threshold",
    (_, foreground, background, minimum) => {
      const a = luminance(block, foreground);
      const b = luminance(block, background);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      expect(ratio).toBeGreaterThanOrEqual(minimum);
    },
  );
});
