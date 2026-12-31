# Toolbar

M3 Expressive toolbars (`md.comp.toolbar` tokens, DSDB v34): frequently
used actions for the current page. Two variants:

## DockedToolbar

```vue
<script setup lang="tsx">
import {Button, DockedToolbar} from "vue-material-expressive";
const Example = () => (
  <DockedToolbar aria-label="Tools">
      <Button>Copy</Button>
    </DockedToolbar>
);
</script>
<template><Example /></template>
```

## FloatingToolbar

```vue
<script setup lang="tsx">
import {Button, FloatingToolbar} from "vue-material-expressive";
const Example = () => (
  <FloatingToolbar aria-label="Tools">
      <Button>Copy</Button>
    </FloatingToolbar>
);
</script>
<template><Example /></template>
```

## Types

`DockedToolbarProps`, `FloatingToolbarProps`.
