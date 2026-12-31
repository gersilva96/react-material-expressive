# Chips

Use [Material 3 Expressive chips](https://m3.material.io/components/chips/overview)
to filter results or represent user input. The 32dp visual container uses
`label-large`, a 12dp resting radius and a fully rounded selected shape.
People chips stay round. Icons use the label color and an 18dp box, or
24dp for a leading avatar. The gap between elements is 4dp.

```vue
<script setup lang="tsx">
import {Chips} from "vue-material-expressive";
const Example = () => (
  <Chips.Group aria-label="Filter" selection="single">
      <Chips text="Unread" selected />
      <Chips text="Read" />
    </Chips.Group>
);
</script>
<template><Example /></template>
```

## Types

`ChipsProps`.
