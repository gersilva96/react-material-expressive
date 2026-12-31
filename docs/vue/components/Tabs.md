# Tabs

Bind `v-model:selected` to the active tab ID. For uncontrolled selection use `defaultSelected`. Disabled tabs are skipped by keyboard navigation.

## TabsPrimary

```vue
<script setup lang="tsx">
import {TabsPrimary} from "vue-material-expressive";
const tabs = [{id:"one",header:"Inbox",content:"New messages"},{id:"two",header:"Sent",content:"Sent mail"}];
const Example = () => (
  <TabsPrimary tabs={tabs} />
);
</script>
<template><Example /></template>
```

## TabsSecondary

```vue
<script setup lang="tsx">
import {TabsSecondary} from "vue-material-expressive";
const tabs = [{id:"one",header:"Inbox",content:"New messages"},{id:"two",header:"Sent",content:"Sent mail"}];
const Example = () => (
  <TabsSecondary tabs={tabs} />
);
</script>
<template><Example /></template>
```

## Types

`TabsPrimaryProps`, `TabsSecondaryProps`.
