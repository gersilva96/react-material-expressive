# ToggleTheme

The theme follows `data-theme` and the dark class on the document element. The control stores the selection under `md-theme`.

## ToggleTheme

```vue
<script setup lang="tsx">
import {ToggleTheme} from "vue-material-expressive";
const icon = <span aria-hidden="true">+</span>;
const Example = () => (
  <ToggleTheme darkIcon={icon} lightIcon={icon} />
);
</script>
<template><Example /></template>
```

## ToggleThemeMenu

```vue
<script setup lang="tsx">
import {ToggleThemeMenu} from "vue-material-expressive";
const icon = <span aria-hidden="true">+</span>;
const Example = () => (
  <ToggleThemeMenu icon={icon} />
);
</script>
<template><Example /></template>
```

## Types

`ToggleThemeProps`, `ToggleThemeMenuProps`.
