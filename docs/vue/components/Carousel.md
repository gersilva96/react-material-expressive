# Carousel

Give the collection an accessible name through `labels.label`. Each Carousel.Item needs a label. Use an href for navigation or a click handler for an action. The default layout is multi-browse.

```vue
<script setup lang="tsx">
import {Carousel} from "vue-material-expressive";
const Example = () => (
  <Carousel labels={{label: "Places"}}>
      <Carousel.Item label="Lake" href="#lake">
        Lake
      </Carousel.Item>
      <Carousel.Item label="Park" href="#park">
        Park
      </Carousel.Item>
    </Carousel>
);
</script>
<template><Example /></template>
```

## Types

`CarouselProps`.
