# FABMenu

M3 Expressive FAB menu: a 56dp FAB that morphs into a fully-round close
button — radius, container color (container → solid set color) and the
icon crossfade ride one fast-spatial spring, like Compose's
`ToggleFloatingActionButton` — revealing up to six menu-item pills above
it, right-aligned and staggered bottom-up (8dp gap to the FAB, 4dp
between items). Each pill reveals by width from its trailing edge
(fast-spatial spring) while fading in on a quicker track, and closing
runs the same springs in reverse, top-down — the Compose
`FloatingActionButtonMenu` choreography. Items use the medium button
metrics (height 56, `title-medium`, icon 24, paddings 24, level 3
shadow) on the set's container color (`md.comp.fab-menu` tokens).

```vue
<script setup lang="tsx">
import {FABMenu} from "vue-material-expressive";
const icon = <span aria-hidden="true">+</span>;
const Example = () => (
  <FABMenu icon={icon}>
      <FABMenu.Item label="New draft" icon={icon} />
    </FABMenu>
);
</script>
<template><Example /></template>
```

## Types

`FABMenuProps`.
