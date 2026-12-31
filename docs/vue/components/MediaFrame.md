# MediaFrame

Presentational frame for media: size/aspect/radius/overflow plus an
optional placeholder, on a surface-container-highest backdrop. Renders no
image of its own — pair it with `Img`, `Video` or any media node.

```vue
<script setup lang="tsx">
import {MediaFrame} from "vue-material-expressive";
const dot = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3C/svg%3E";
const Example = () => (
  <MediaFrame>
      <img src={dot} alt="Dot" />
    </MediaFrame>
);
</script>
<template><Example /></template>
```

## Types

`MediaFrameProps`.
