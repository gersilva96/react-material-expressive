# Dialog

Bind `v-model:open` to visibility. Supply a label or compose Dialog.Header with a headline. Keep controls inside the dialog so keyboard focus can return to the trigger.

```vue
<script setup lang="tsx">
import {ref} from "vue";
import {Button, Dialog} from "vue-material-expressive";
const open = ref(true);
const close = () => { open.value = false };
const Example = () => (
  <Dialog isVisible={open.value} onClose={close}>
      <Dialog.Header headline="Save changes?" />
      <Dialog.Body>Unsaved draft</Dialog.Body>
      <Dialog.Footer>
        <Button>Save</Button>
      </Dialog.Footer>
    </Dialog>
);
</script>
<template><Example /></template>
```

## Types

`DialogProps`.
