# Button

Use the default slot for the label. Pass an icon through the `iconLeft` or `iconRight` slot. A supplied `selected` value controls the pressed state. The text variant has no toggle treatment.

```vue
<script setup lang="ts">
import {Button} from "vue-material-expressive";
const save = () => console.log("Saved");
</script>
<template>
  <Button variant="tonal" :selected="false" @click="save">Save</Button>
</template>
```

## Types

`ButtonProps`.
