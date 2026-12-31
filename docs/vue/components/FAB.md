# FAB

[M3 floating action buttons](https://m3.material.io/components/floating-action-button/specs) and [extended FABs](https://m3.material.io/components/extended-fab/specs). FAB sizes 56/80/96 with shapes
large/large-increased/extra-large and icons 24/28/36 (80 is the default
M3 Expressive medium FAB); Extended FAB comes in the M3 Expressive sizes
small 56 (large shape, title-medium, icon 24, padding 16, gap 8), medium
80 (large-increased, title-large, icon 28, padding 26, gap 12) and large
96 (extra-large, headline-small, icon 36, padding 28, gap 16). Both rest
at elevation level 3 and raise to 4 on hover.

## FAB

```vue
<script setup lang="tsx">
import {FAB} from "vue-material-expressive";
const icon = <span aria-hidden="true">+</span>;
const Example = () => (
  <FAB icon={icon} aria-label="Create" />
);
</script>
<template><Example /></template>
```

## ExtendedFAB

```vue
<script setup lang="tsx">
import {ExtendedFAB} from "vue-material-expressive";
const icon = <span aria-hidden="true">+</span>;
const Example = () => (
  <ExtendedFAB icon={icon} text="Create" />
);
</script>
<template><Example /></template>
```

## Types

`FABProps`, `ExtendedFABProps`.
