# NavigationBar

M3 Expressive flexible navigation bar: height 64,
surface-container, 3–5 destinations. Vertical items (default) carry a
32×56 indicator pill over the 24px icon with `label-medium` below;
`horizontal` switches to the medium-window configuration — fixed-width
40dp pills holding icon + label, centered in the bar. On selection the
indicator springs its width and alpha from the center (one axis,
default-spatial spring) while the icon swaps to its filled variant, and
the press ripple runs inside the pill. Active colors: indicator
`secondary-container`, icon `on-secondary-container`, label `secondary`
when vertical (below the pill) but `on-secondary-container` when
`horizontal` (inside the pill, on the indicator, matching the icon);
inactive `on-surface-variant`.

```vue
<script setup lang="tsx">
import {NavigationBar} from "vue-material-expressive";
const icon = <span aria-hidden="true">+</span>;
const Example = () => (
  <NavigationBar aria-label="Destinations">
      <NavigationBar.Item icon={icon} label="Create" href="#create" active />
    </NavigationBar>
);
</script>
<template><Example /></template>
```

## Types

`NavigationBarProps`.
