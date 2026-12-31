# ButtonGroup

M3 Expressive standard button group: an invisible container that spaces
its buttons per size (18/12/8/8/8dp — wider on small sizes to preserve
48dp touch targets) and adds the press interaction between them: the
pressed button widens while its direct neighbors compress, animated by
the shared 200ms emphasized morph (web approximation of the Compose
~15% width spring).

```vue
<script setup lang="tsx">
import {Button, ButtonGroup} from "vue-material-expressive";
const Example = () => (
  <ButtonGroup label="File">
      <Button>Save</Button>
      <Button>Print</Button>
    </ButtonGroup>
);
</script>
<template><Example /></template>
```

## Types

`ButtonGroupProps`.
