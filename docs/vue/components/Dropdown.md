# Dropdown

Trigger + anchor for the shared M3E vertical [Menu](Menu.md): it positions
the menu below the trigger and owns the open state (toggles on trigger
click, closes on outside click, item activation or Escape, and returns
focus to the trigger). All the menu visuals and keyboard come from `Menu`,
so `Dropdown.Item` is an alias of `Menu.Item` and you can also use
`Menu.Label` / `Menu.Divider` and the `selected` / `badge` item props.
Standard (surface-based) by default or `vibrant` (tertiary-based).

```vue
<script setup lang="tsx">
import {Button, Dropdown} from "vue-material-expressive";
const Example = () => (
  <Dropdown menu={<Dropdown.Item label="Print" />}>
      <Button>Actions</Button>
    </Dropdown>
);
</script>
<template><Example /></template>
```

## Types

`DropdownProps`.
