# Slider

Bind `v-model` to a number or a `{min, max}` pair for SliderDual. Pass `defaultValue` for local state. Set the allowed interval and step on the control.

## Slider

```vue
<script setup lang="tsx">
import {Slider} from "vue-material-expressive";
const Example = () => (
  <Slider defaultValue={35} labels={{label: "Volume"}} />
);
</script>
<template><Example /></template>
```

## SliderDual

```vue
<script setup lang="tsx">
import {SliderDual} from "vue-material-expressive";
const Example = () => (
  <SliderDual
      defaultValue={{min: 20, max: 80}}
      labels={{label: "Price"}}
    />
);
</script>
<template><Example /></template>
```

## Types

`SliderProps`, `SliderDualProps`.
