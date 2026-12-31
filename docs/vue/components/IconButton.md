# IconButton

M3 icon button: 40×40 visual container with a 48×48 touch target, 24px
icon, full shape. M3 Expressive sizes, widths, shapes and the toggle
(`selected`) variant are available.

```vue
<script setup lang="tsx">
import {IconButton} from "vue-material-expressive";
const icon = <span aria-hidden="true">+</span>;
const Example = () => (
  <IconButton icon={icon} aria-label="Add" />
);
</script>
<template><Example /></template>
```

## Types

`IconButtonProps`.
