import {render, screen} from "@testing-library/react";
import {describe, expect, it} from "vitest";
import {ExtendedFAB} from "./ExtendedFAB";
import {FAB} from "./FAB";

describe("FAB and ExtendedFAB", () => {
  it.each(["primary", "secondary", "tertiary"] as const)(
    "supports the %s container and solid color pair",
    (variant) => {
      render(
        <>
          <FAB aria-label="Add" variant={variant} />
          <ExtendedFAB variant={variant}>Create</ExtendedFAB>
          <FAB aria-label="Edit" solid variant={variant} />
          <ExtendedFAB solid variant={variant}>
            Compose
          </ExtendedFAB>
        </>,
      );
      const buttons = screen.getAllByRole("button");
      for (const button of buttons.slice(0, 2))
        expect(button).toHaveClass(variant);
      for (const button of buttons.slice(2)) {
        expect(button).toHaveClass(`bg-${variant}`, `text-on-${variant}`);
        expect(button).not.toHaveClass(variant);
        expect(button).not.toHaveAttribute("solid");
        expect(button).toHaveAttribute("type", "button");
      }
    },
  );
});
