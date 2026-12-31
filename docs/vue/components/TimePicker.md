# TimePicker

The time value is a pair of hours and minutes on a 24-hour clock. Modal changes commit on confirmation. Use TimePicker.Inline with `v-model` to receive edits immediately.

```vue
<script setup lang="tsx">
import {ref} from "vue";
import {TimePicker} from "vue-material-expressive";
const open = ref(true);
const close = () => { open.value = false };
const Example = () => (
  <TimePicker isVisible={open.value} onClose={close} />
);
</script>
<template><Example /></template>
```

## Types

`TimePickerProps`.
