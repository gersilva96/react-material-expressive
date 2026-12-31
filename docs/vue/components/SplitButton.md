# SplitButton

M3 Expressive split button: a leading action button plus a trailing menu
button separated by a 2dp gap. Outer corners are full; the inner corners
morph on hover/focus/press (4/4/4/8/12dp at rest → 8/12/12/20/20dp per
size). While the menu is open the trailing button rounds to full, centers
its caret (rotated 180°) and keeps a pressed-opacity state layer — the
container colors never change on selection (spec). Colors, state layers,
elevation and disabled states are the standard button ones, so themes
apply via the same tokens.

```vue
<script setup lang="tsx">
import {SplitButton} from "vue-material-expressive";
const Example = () => (
  <SplitButton
      text="Send"
      menu={<SplitButton.Item label="Schedule" />}
    />
);
</script>
<template><Example /></template>
```

## Types

`SplitButtonProps`.
