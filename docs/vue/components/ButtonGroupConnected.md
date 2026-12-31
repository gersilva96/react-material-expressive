# ButtonGroupConnected

M3 Expressive connected button group: buttons joined by 2dp gaps where
the group controls the corners. Outer edges keep the group shape — full
(round) or the per-size square value (4/8/8/16/20dp) — while inner
corners stay small (8/8/8/16/20dp), sharpen while pressed (4/4/4/12/16dp)
and round to full when a toggle button is selected. Unlike the standard
`ButtonGroup` there is no interaction between neighbors. It is the
M3 Expressive successor of the segmented buttons.

```vue
<script setup lang="tsx">
import {Button, ButtonGroupConnected} from "vue-material-expressive";
const Example = () => (
  <ButtonGroupConnected label="Views">
      <Button selected>Day</Button>
      <Button selected={false}>Week</Button>
    </ButtonGroupConnected>
);
</script>
<template><Example /></template>
```

## Types

`ButtonGroupConnectedProps`.
