# Video

Use a local source, provide an accessible label and enable native controls. Let the viewer start playback.

```vue
<script setup lang="tsx">
import {Video} from "vue-material-expressive";
const Example = () => (
  <Video autoPlay={false} controls aria-label="Product tour" />
);
</script>
<template><Example /></template>
```

## Types

`VideoProps`.
