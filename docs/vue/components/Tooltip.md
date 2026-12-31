# Tooltip

[Plain tooltips](https://m3.material.io/components/tooltips/specs) describe a control briefly. Rich tooltips can include a short subhead, longer text, links and up to two text buttons.

```vue
<script setup lang="tsx">
import {Button, Tooltip} from "vue-material-expressive";
const Example = () => (
  <Tooltip text="Save draft" defaultOpen>
      <Button>Save</Button>
    </Tooltip>
);
</script>
<template><Example /></template>
```

## Types

`TooltipProps`.
