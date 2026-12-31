# Layers

Layout helpers. `Container` is a dotted showcase panel (token-based dot
grid, large shape) for presenting content over a neutral, theme-aware
background. `Section` is a responsive content band: column on small
screens, row on `lg+`.

## Container

```vue
<script setup lang="tsx">
import {Container} from "vue-material-expressive";
const Example = () => (
  <Container>Content</Container>
);
</script>
<template><Example /></template>
```

## Section

```vue
<script setup lang="tsx">
import {Section} from "vue-material-expressive";
const Example = () => (
  <Section>News</Section>
);
</script>
<template><Example /></template>
```

## Types

`ContainerProps`, `SectionProps`.
