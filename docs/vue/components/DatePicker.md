# DatePicker

Use `v-model:open` for modal visibility and `v-model` for confirmed dates. `DatePicker.Docked` takes a single date or `null`.

`DatePicker`, `DatePicker.Docked` and `DateRangePicker` use `en-US` for server rendering and the initial hydration pass when `locale` is omitted. After mounting, they use the browser locale for calendar labels, date hints and parsing. Pass an explicit locale such as `locale="es-AR"` to use the same date order from the first render onward.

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
