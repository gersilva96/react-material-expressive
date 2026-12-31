# Gallery

Stacked media gallery with 8dp gaps; compose rows with `Gallery.Row` and
size each media by width fractions.

```vue
<script setup lang="tsx">
import {Gallery, Img} from "vue-material-expressive";
const dot = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3C/svg%3E";
const Example = () => (
  <Gallery>
      <Gallery.Row>
        <Img src={dot} alt="Dot" />
      </Gallery.Row>
    </Gallery>
);
</script>
<template><Example /></template>
```

## Types

`GalleryProps`.
