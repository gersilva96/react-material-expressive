# TopAppBar

M3 top app bar container with the variants as sub-parts:
`TopAppBar.Small` / `.Center` (64dp, `title-large`), `.Medium` and
`.Large`. The container is `surface` (swap to `surface-container` on
scroll); bar padding is 4dp. Every title variant takes an optional `subtitle`
(rendered under the title).

```vue
<script setup lang="tsx">
import {TopAppBar} from "vue-material-expressive";
const Example = () => (
  <TopAppBar>
      <TopAppBar.Small title="Messages" />
    </TopAppBar>
);
</script>
<template><Example /></template>
```

## Types

`TopAppBarProps`.
