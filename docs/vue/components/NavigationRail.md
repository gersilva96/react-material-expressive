# NavigationRail

M3 Expressive navigation rail. Collapsed: 96dp wide (80 with `narrow`)
on `surface`, 44dp top spacing, vertical items (32×56 indicator pill,
`label-medium` below, 4dp apart). `expanded` morphs it into the 220dp
rail that replaces the navigation drawer: the springing width
(default-spatial; fast-spatial when `modal`) drives a continuous morph —
each item is a single row pill stretched open by its label slot into a
content-hugging 56dp row (`label-large` — larger than the collapsed
`label-medium` below-label, leading icon, anchored at the 20dp side
padding — the pill wraps icon + label, it is not full width), the
below-label collapses while the side-label reveals inside the growing
pill (the active expanded label sits on the indicator, so it takes
`on-secondary-container` to match the icon — the collapsed below-label
stays `secondary` on the surface), and the rail FAB extends with its
label. The menu button (rendered when `onMenuClick` is set) toggles the
morph; the library draws its default M3 icon, swapping `menu` → `menu_open`
with `expanded` (override either glyph via `menuIcon`/`menuOpenIcon`). `modal` overlays
the expansion as a full-window drawer (fixed, spanning the available
height like the 32% scrim; surface-container, level 2, large end corners)
instead of pushing content; the overlay surface eases out in lockstep with the
width as the rail collapses, deflating smoothly into the resting rail. The selection animation matches the bar:
indicator expands from the center with the press ripple inside the pill.

```vue
<script setup lang="tsx">
import {NavigationRail} from "vue-material-expressive";
const icon = <span aria-hidden="true">+</span>;
const Example = () => (
  <NavigationRail>
      <NavigationRail.Item
        icon={icon}
        label="Create"
        href="#create"
        active
      />
    </NavigationRail>
);
</script>
<template><Example /></template>
```

## Types

`NavigationRailProps`.
