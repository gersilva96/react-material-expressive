# TextField

Use `v-model` for editable text, `label` for an associated accessible name and `supportingText` for a hint. InputFilled and InputOutlined use an input. TextFieldFilled and TextFieldOutlined use a textarea.

## InputFilled

```vue
<script setup lang="tsx">
import {InputFilled} from "vue-material-expressive";
const Example = () => (
  <InputFilled label="Name" />
);
</script>
<template><Example /></template>
```

## InputOutlined

```vue
<script setup lang="tsx">
import {InputOutlined} from "vue-material-expressive";
const Example = () => (
  <InputOutlined label="Name" />
);
</script>
<template><Example /></template>
```

## TextFieldFilled

```vue
<script setup lang="tsx">
import {TextFieldFilled} from "vue-material-expressive";
const Example = () => (
  <TextFieldFilled label="Notes" />
);
</script>
<template><Example /></template>
```

## TextFieldOutlined

```vue
<script setup lang="tsx">
import {TextFieldOutlined} from "vue-material-expressive";
const Example = () => (
  <TextFieldOutlined label="Notes" />
);
</script>
<template><Example /></template>
```

## Types

`InputFilledProps`, `InputOutlinedProps`, `TextFieldFilledProps`, `TextFieldOutlinedProps`.
