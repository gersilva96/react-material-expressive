# AvatarStack

Overlapping avatar row with a surface ring and a hover raise per avatar.
The hover raise (−2px + scale 1.05) runs on the M3E fast-spatial spring
(350ms `linear()` port) and lifts the hovered avatar above its neighbors.

```vue
<script setup lang="tsx">
import {AvatarStack} from "vue-material-expressive";
const Example = () => (
  <AvatarStack avatars={[{id: "1", initials: "AG", alt: "Alex Green"}]} />
);
</script>
<template><Example /></template>
```

## Types

`AvatarStackProps`.
