# Radio

Bind `v-model:checked` to a boolean. Use `defaultChecked` for uncontrolled state. The native `value` remains separate for form submission.

```vue
<script setup lang="tsx">
import {Radio} from "vue-material-expressive";
const Example = () => (
  <Radio label="Email" name="delivery" />
);
</script>
<template><Example /></template>
```

## Types

`RadioProps`.
