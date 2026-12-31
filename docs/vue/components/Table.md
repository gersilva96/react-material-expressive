# Table

Data table with a horizontal-scroll wrapper, surface-container header and
zebra rows. Fully data-agnostic — rows come from the consumer. Sub-parts:
`Table.Head`, `Table.Body`, `Table.Row`, `Table.Cell`, `Table.HeaderCell`,
`Table.TextContainer`.

```vue
<script setup lang="tsx">
import {Table} from "vue-material-expressive";
const Example = () => (
  <Table aria-label="Mail">
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell>Subject</Table.HeaderCell>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row>
          <Table.Cell>Report</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
);
</script>
<template><Example /></template>
```

## Types

`TableProps`.
