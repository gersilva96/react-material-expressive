# Link

Use an anchor destination in `href`. Supply the current path when active state should follow a router.

## LinkBox

```vue
<script setup lang="tsx">
import {LinkBox} from "vue-material-expressive";
const Example = () => (
  <LinkBox href="#inbox">Inbox</LinkBox>
);
</script>
<template><Example /></template>
```

## LinkContainer

```vue
<script setup lang="tsx">
import {LinkContainer} from "vue-material-expressive";
const Example = () => (
  <LinkContainer href="#draft">Draft</LinkContainer>
);
</script>
<template><Example /></template>
```

## Types

`LinkBoxProps`, `LinkContainerProps`.
