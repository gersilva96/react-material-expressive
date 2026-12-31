# List

[Material 3 Expressive lists](https://m3.material.io/components/lists/overview)
support two visual styles. Both use 20dp icon slots, 16dp side padding,
12dp spacing, and 56, 72 or 88dp minimum heights for one, two or three
lines. Three-line rows align their contents to the top. Corners use a 4dp
inner radius and 16dp outer radius. Selected rows have 16dp corners
and the `secondary-container` color pair.

```vue
<script setup lang="tsx">
import {List} from "vue-material-expressive";
const Example = () => (
  <List>
      <List.Item headline="Inbox" href="#inbox" />
    </List>
);
</script>
<template><Example /></template>
```

## Types

`ListProps`.
