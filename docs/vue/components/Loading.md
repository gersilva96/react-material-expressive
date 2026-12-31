# Loading

Icon-sized circular **indeterminate** spinner, colored with currentColor
(defaults to primary). M3 sizing: **40px** diameter (the non-wavy
`CircularProgressIndicatorTokens.Size`; 48 is only the wavy baseline), 4px
stroke. The animation is an SVG arc with round caps that grows ~10°↔270°
while it spins — the **same `_Spinner` `Circle` renders when
indeterminate**.

```vue
<script setup lang="tsx">
import {Loading} from "vue-material-expressive";
const Example = () => (
  <Loading />
);
</script>
<template><Example /></template>
```

## Types

`LoadingProps`.
