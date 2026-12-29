import {expect, it} from "vitest";
import {placePopover} from "@material-expressive/core/popover";
const anchor = {left: 160, right: 240, top: 230, bottom: 270, width: 80};
const viewport = {width: 300, height: 360};
it("keeps the flipped side when constrained content still needs more space", () => {
  const placement = placePopover(
    anchor,
    {width: 110, height: 70, scrollHeight: 200},
    viewport,
    {fitHeight: true, matchWidth: true, gap: 4},
  );
  expect(placement).toEqual({
    flippedVertically: true,
    left: 160,
    top: 156,
    maxHeight: 218,
    width: 80,
  });
});
it("shifts aligned overlays inside the viewport and flips above or below", () => {
  expect(
    placePopover(anchor, {width: 150, height: 70}, viewport),
  ).toMatchObject({left: 142, top: 270, flippedVertically: false});
  expect(
    placePopover(
      {...anchor, top: 20, bottom: 60},
      {width: 100, height: 90},
      viewport,
      {placement: "top-end"},
    ),
  ).toMatchObject({left: 140, top: 60, flippedVertically: true});
});
it("flips a submenu horizontally and keeps its bottom edge visible", () => {
  expect(
    placePopover(anchor, {width: 130, height: 140}, viewport, {
      placement: "right-start",
      gap: 4,
    }),
  ).toMatchObject({left: 26, top: 212, flippedVertically: false});
});
