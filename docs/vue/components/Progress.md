# Progress

M3 Expressive progress indicators. `Progress` is linear (primary
indicator over a secondary-container track with a 4px gap and a stop
indicator; optional `wavy` sine variant); `Circle` is circular (4px
stroke, 4px track gap, optional center content). Both support determinate
(`value` 0–100) and `indeterminate` modes with proper `progressbar`
semantics; the linear indeterminate is the @material/web two-bar (a primary +
secondary bar translate/scale across; `wavy` runs the same choreography with
each segment drawn as a traveling sine), and the circular indeterminate is an
SVG arc with round caps that grows ~10°↔270° while it spins (`wavy` ripples
that spinning arc).

## Circle

```vue
<script setup lang="tsx">
import {Circle} from "vue-material-expressive";
const Example = () => (
  <Circle value={40} />
);
</script>
<template><Example /></template>
```

## Progress

```vue
<script setup lang="tsx">
import {Progress} from "vue-material-expressive";
const Example = () => (
  <Progress value={40} />
);
</script>
<template><Example /></template>
```

## Types

`CircleProps`, `ProgressProps`.
