# OverflowMenu

An Expressive [Menu](Menu.md) anchored to a corner of its trigger, defaulting
to the bottom right. Shares the rounded surface, level 3 elevation and
optional vibrant color scheme of Dropdown.

```vue
<script setup lang="tsx">
import {Button, OverflowMenu} from "vue-material-expressive";
const Example = () => (
  <OverflowMenu menu={<OverflowMenu.Item label="Print" />}>
      <Button>More</Button>
    </OverflowMenu>
);
</script>
<template><Example /></template>
```

## Types

`OverflowMenuProps`.
