# Checkbox

Bind `v-model:checked` to a boolean. Use `defaultChecked` for uncontrolled state. The native `value` remains separate for form submission.

```vue
<script setup lang="tsx">
import {Checkbox} from "vue-material-expressive";
const Example = () => (
  <Checkbox label="Notify me" />
);
</script>
<template><Example /></template>
```

## Types

`CheckboxProps`.
