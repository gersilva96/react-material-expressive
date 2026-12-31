# Sheets

The default modal sheets appear over a 32% scrim, on surface-container-low at elevation 1.
Modal sheets lock body scrolling and trap focus. Set `variant="standard"` to
place the surface in the page layout and keep the rest of the page interactive.
Both modes stay mounted through their exit animation.

## BottomSheet

```vue
<script setup lang="tsx">
import {ref} from "vue";
import {BottomSheet} from "vue-material-expressive";
const open = ref(true);
const close = () => { open.value = false };
const Example = () => (
  <BottomSheet isVisible={open.value} label="Filters" onClose={close}>
      By date
    </BottomSheet>
);
</script>
<template><Example /></template>
```

## SideSheet

```vue
<script setup lang="tsx">
import {ref} from "vue";
import {SideSheet} from "vue-material-expressive";
const open = ref(true);
const close = () => { open.value = false };
const Example = () => (
  <SideSheet isVisible={open.value} title="Details" onClose={close}>
      File name
    </SideSheet>
);
</script>
<template><Example /></template>
```

## Types

`BottomSheetProps`, `SideSheetProps`.
