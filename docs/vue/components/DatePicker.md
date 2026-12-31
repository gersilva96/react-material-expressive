# DatePicker

Use `v-model:open` for modal visibility and `v-model` for confirmed dates. DatePicker.Docked takes a single date or null. Set `locale` explicitly when the server and browser may use different date orders.

## DatePicker

```vue
<script setup lang="tsx">
import {ref} from "vue";
import {DatePicker} from "vue-material-expressive";
const open = ref(true);
const close = () => { open.value = false };
const Example = () => (
  <DatePicker isVisible={open.value} onClose={close} />
);
</script>
<template><Example /></template>
```

## DateRangePicker

```vue
<script setup lang="tsx">
import {ref} from "vue";
import {DateRangePicker} from "vue-material-expressive";
const open = ref(true);
const close = () => { open.value = false };
const Example = () => (
  <DateRangePicker isVisible={open.value} onClose={close} />
);
</script>
<template><Example /></template>
```

## Types

`DatePickerProps`, `DateRangePickerProps`.
