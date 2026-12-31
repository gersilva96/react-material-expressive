# Perspective

A scoped `render` slot takes priority over the `image` slot, default content and native image. Provide meaningful alternative text for informative images.

## PerspectiveCard

```vue
<script setup lang="tsx">
import {PerspectiveCard} from "vue-material-expressive";
const Example = () => (
  <PerspectiveCard>Places</PerspectiveCard>
);
</script>
<template><Example /></template>
```

## PerspectiveImage

```vue
<script setup lang="tsx">
import {PerspectiveImage} from "vue-material-expressive";
const dot = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3C/svg%3E";
const Example = () => (
  <PerspectiveImage>
      <img src={dot} alt="Dot" />
    </PerspectiveImage>
);
</script>
<template><Example /></template>
```

## Types

`PerspectiveCardProps`, `PerspectiveImageProps`.
