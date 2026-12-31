# Card

M3 card (shape medium, 16dp padding) with composable sub-parts:
`Card.Header`, `Card.Body`, `Card.Footer`.

```vue
<script setup lang="tsx">
import {Card} from "vue-material-expressive";
const Example = () => (
  <Card>
      <Card.Header>Message</Card.Header>
      <Card.Body>Draft</Card.Body>
      <Card.Footer>Today</Card.Footer>
    </Card>
);
</script>
<template><Example /></template>
```

## Types

`CardProps`.
