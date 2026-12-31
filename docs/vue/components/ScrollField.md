# ScrollField

Bind `v-model` to a member of the values array. Use either numbers or strings throughout. Supply a label through `labels.label`.

```vue
<script setup lang="tsx">
import {ScrollField} from "vue-material-expressive";
const Example = () => (
  <ScrollField values={[10, 20, 30]} labels={{label: "Minutes"}} />
);
</script>
<template><Example /></template>
```

## Types

`ScrollFieldProps`.
