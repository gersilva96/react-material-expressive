# Badge

[Material badges](https://m3.material.io/components/badges/specs) use
`on-error` text on the `error` fill. When customizing the fill, check that
the label still reaches 7:1 for enhanced contrast. `Badge` is the large badge
(min 16px, `label-small` count), `DotBadge` the 6px small badge,
`OnIconBadge` a count badge pre-positioned on an icon's top-right corner.

## Badge

```vue
<script setup lang="tsx">
import {Badge} from "vue-material-expressive";
const Example = () => (
  <Badge text="New" />
);
</script>
<template><Example /></template>
```

## DotBadge

```vue
<script setup lang="tsx">
import {DotBadge} from "vue-material-expressive";
const Example = () => (
  <DotBadge />
);
</script>
<template><Example /></template>
```

## OnIconBadge

```vue
<script setup lang="tsx">
import {Icon, OnIconBadge} from "vue-material-expressive";
const icon = <span aria-hidden="true">+</span>;
const Example = () => (
  <div style={{position: "relative", width: "24px", height: "24px", margin: "8px"}}>
      <Icon icon={icon} />
      <OnIconBadge count={3} />
    </div>
);
</script>
<template><Example /></template>
```

## Types

`BadgeProps`, `DotBadgeProps`, `OnIconBadgeProps`.
