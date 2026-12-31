# Snackbar

M3 snackbar: shape extra-small (4), inverse-surface, min height 48, width
344–600, `body-medium` text. Action and close render as real M3 buttons
recolored to inverse roles. `SnackbarWrapper` is the fixed bottom-centered
stacking area.

## Snackbar

```vue
<script setup lang="tsx">
import {ref} from "vue";
import {Snackbar} from "vue-material-expressive";
const open = ref(true);
const close = () => { open.value = false };
const Example = () => (
  <Snackbar isVisible={open.value} text="Saved" showClose onClose={close} />
);
</script>
<template><Example /></template>
```

## SnackbarWrapper

```vue
<script setup lang="tsx">
import {Snackbar, SnackbarWrapper} from "vue-material-expressive";
const Example = () => (
  <SnackbarWrapper>
      <Snackbar isVisible text="Saved" />
    </SnackbarWrapper>
);
</script>
<template><Example /></template>
```

## Types

`SnackbarProps`, `SnackbarWrapperProps`.
