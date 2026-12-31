# Combobox

Use `v-model` for the committed selection and `@input-change` for the draft query. Filter the options in the parent and keep each value unique. Arrow keys move the highlight. Enter commits the highlighted option.

## ComboboxFilled

```vue
<script setup lang="tsx">
import {ComboboxFilled} from "vue-material-expressive";
const options = [{value:"a",label:"Amber"},{value:"b",label:"Blue"}];
const Example = () => (
  <ComboboxFilled label="Color" options={options} />
);
</script>
<template><Example /></template>
```

## ComboboxOutlined

```vue
<script setup lang="tsx">
import {ComboboxOutlined} from "vue-material-expressive";
const options = [{value:"a",label:"Amber"},{value:"b",label:"Blue"}];
const Example = () => (
  <ComboboxOutlined label="Color" options={options} />
);
</script>
<template><Example /></template>
```

## Types

`ComboboxFilledProps`, `ComboboxOutlinedProps`.
