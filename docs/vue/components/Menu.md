# Menu

Use Menu.Item for each option and Menu.Sub for nested menus. Labels and dividers do not receive keyboard focus. Use Escape to dismiss one level.

```vue
<script setup lang="tsx">
import {Menu} from "vue-material-expressive";
const Example = () => (
  <Menu aria-label="File">
      <Menu.Item label="Save" />
    </Menu>
);
</script>
<template><Example /></template>
```

## Types

`MenuProps`.
