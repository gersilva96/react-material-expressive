# Select

Bind `v-model` to an option value. Each option needs a unique value. Options can be disabled. Provide a name to include the selected value in form data.

## SelectFilled

```vue
<script setup lang="tsx">
import {SelectFilled} from "vue-material-expressive";
const options = [{value:"a",label:"Amber"},{value:"b",label:"Blue"}];
const Example = () => (
  <SelectFilled label="Color" options={options} />
);
</script>
<template><Example /></template>
```

## SelectOutlined

```vue
<script setup lang="tsx">
import {SelectOutlined} from "vue-material-expressive";
const options = [{value:"a",label:"Amber"},{value:"b",label:"Blue"}];
const Example = () => (
  <SelectOutlined label="Color" options={options} />
);
</script>
<template><Example /></template>
```

## Types

`SelectFilledProps`, `SelectOutlinedProps`.
