# Stories

A scoped `render` slot takes priority over the `image` slot, default content and native image. Provide meaningful alternative text for informative images.

```vue
<script setup lang="tsx">
import {Stories} from "vue-material-expressive";
const dot = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3C/svg%3E";
const Example = () => (
  <Stories>
      <Stories.User name="Alex" src={dot} alt="Alex" />
    </Stories>
);
</script>
<template><Example /></template>
```

## Types

`StoriesProps`.
