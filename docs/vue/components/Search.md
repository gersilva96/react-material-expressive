# Search

Place a single Search.Input in the default slot. Use the `result` slot for search suggestions and `v-model` on the input for its text. Escape dismisses suggestions.

## Search

```vue
<script setup lang="tsx">
import {Search} from "vue-material-expressive";
const Example = () => (
  <Search result={<Search.Item label="Inbox" />}>
      <Search.Input />
    </Search>
);
</script>
<template><Example /></template>
```

## SearchInput

```vue
<script setup lang="tsx">
import {SearchInput} from "vue-material-expressive";
const Example = () => (
  <SearchInput clearable defaultValue="Inbox" />
);
</script>
<template><Example /></template>
```

## Types

`SearchProps`, `SearchInputProps`.
