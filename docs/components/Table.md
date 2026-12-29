# Table

Data table with a horizontal-scroll wrapper, surface-container header and
zebra rows. Fully data-agnostic — rows come from the consumer. Sub-parts:
`Table.Head`, `Table.Body`, `Table.Row`, `Table.Cell`, `Table.HeaderCell`,
`Table.TextContainer`.

> **Note**: M3 publishes no data table component (it was retired after
> M2), so this one is an in-house design over M3 foundations: official
> color tokens, `title-small` headers, `body-medium` cells and zebra rows
> on `surface-container/50` instead of dividers. Rows are non-interactive
> by default, like Card.

## Import

```tsx
import {Table} from "react-material-expressive";
```

## API

```ts
interface TableLabels {
  scrollArea?: string; // default "Scrollable table"
}
interface TableProps extends ComponentProps<"table"> {
  labels?: TableLabels;
  wrapperClassName?: string; // scroll wrapper
}
// Head/Body/Row: native thead/tbody/tr props
interface TableCellProps extends ComponentProps<"td"> {
  data?: ReactNode;
}
interface TableHeaderCellProps extends ComponentProps<"th"> {
  data?: ReactNode;
}
interface TextContainerProps {
  children?: ReactNode;
  className?: string;
  data?: ReactNode;
  width?: string;
} // default w-[300px]
```

## Example

```tsx
<Table>
  <Table.Head>
    <Table.Row>
      <Table.HeaderCell>Name</Table.HeaderCell>
      <Table.HeaderCell>Role</Table.HeaderCell>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    {rows.map((row) => (
      <Table.Row key={row.id}>
        <Table.Cell>{row.name}</Table.Cell>
        <Table.Cell>
          <Table.TextContainer>{row.longText}</Table.TextContainer>
        </Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>
</Table>
```

## Keyboard access

When the table overflows its wrapper, Tab focuses the scroll area and shows
an inset focus outline. Use the arrow keys to scroll. Tab and Shift+Tab
continue through the normal focus order, including links and form controls
inside cells. When the table fits, the wrapper adds no tab stop.

Use a caption, `aria-label` or `aria-labelledby` to identify the native table.
The `ref` prop still points to that table. Set `labels.scrollArea` to translate
the surrounding group's name or distinguish multiple scrollable tables.
The `TableLabels` type is exported from `react-material-expressive`.

```tsx
<Table aria-label="Proyectos" labels={{scrollArea: "Desplazar proyectos"}}>
  {/* Table content */}
</Table>
```

## Gotchas

- Wrap long copy in `Table.TextContainer` to keep a readable measure.
  Pass a CSS class such as `width="w-1/2"` to change the width. You can import
  `TextContainerProps` directly from `react-material-expressive`.
- Cells accept `data` as a children fallback (handy when mapping objects).
