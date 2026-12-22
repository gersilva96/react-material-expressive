# List

[Material 3 Expressive lists](https://m3.material.io/components/lists/overview)
support two visual styles. Both use 20dp icon slots, 16dp side padding,
12dp spacing, and 56, 72 or 88dp minimum heights for one, two or three
lines. Three-line rows align their contents to the top. Corners use a 4dp
inner radius and 16dp outer radius. Selected rows have 16dp corners
and the `secondary-container` color pair.

## Migration

- Replace `variant="expressive"` with `variant="segmented"` or omit it.
  The default uses `surface` tiles with a 2dp gap. A surrounding
  `surface-container` makes the separation visible.
- Replace `variant="plain"` with `variant="standard"` for contiguous rows.
  The standard style inherits its background and uses Expressive shapes.
- Move secondary buttons and switches from interactive rows into `actions`.
  For row selection, set `selection` on the list and keep `selected` on each item.

## API

```ts
interface ListProps extends ComponentProps<"ul"> {
  selection?: "single" | "multiple";
  variant?: "standard" | "segmented";
}

interface ListItemProps {
  actions?: ReactNode;
  body?: ReactNode; // supporting text
  children?: ReactNode; // custom content
  className?: string; // outer row
  details?: ReactNode; // expandable content
  disabled?: boolean;
  headline?: ReactNode;
  href?: string;
  label?: ReactNode; // overline
  leftElement?: ReactNode;
  onClick?: MouseEventHandler<HTMLElement>;
  rightElement?: ReactNode;
  selected?: boolean;
  target?: string;
}
```

## Action lists

Without `selection`, a row is static until it receives `onClick`, `href`
or `details`. Links use native anchors, with `aria-current="page"` for the
current destination. A row with `details` uses a disclosure button with
`aria-expanded` and `aria-controls`. Links take priority over disclosure.
Keep icons, media and extra text in the leading, content and trailing
slots. Place independent controls in `actions` so they remain siblings of
the primary action.

```tsx
import {List, Switch} from "react-material-expressive";

<List variant="standard">
  <List.Item
    headline="Updates"
    href="/updates"
    actions={<Switch aria-label="Notify me about updates" />}
  />
  <List.Item
    headline="Folders"
    details={
      <List>
        <List.Item headline="Work" href="/work" />
        <List.Item headline="Personal" href="/personal" />
      </List>
    }
  />
</List>;
```

## Choosing items

Set `selection="single"` or `selection="multiple"` and name the list
with `aria-label` or `aria-labelledby`. These modes use a listbox with
options, `aria-selected` and a checkmark. The app controls the values.
For multiple selection, toggle membership in an array or set on click.
Links, disclosures and secondary actions are unavailable in selection mode.
Keep all option slots free of interactive controls.

```tsx
const [folder, setFolder] = useState("Drafts");

<List aria-label="Choose a folder" selection="single">
  {["Inbox", "Drafts", "Sent"].map((name) => (
    <List.Item
      key={name}
      headline={name}
      selected={name === folder}
      onClick={() => setFolder(name)}
    />
  ))}
</List>;
```

Tab enters at the selected or first enabled action. Arrows wrap across
enabled actions, including secondary buttons. Home and End jump to the
first and last. Enter and Space activate the focused action. Nested lists
have their own focus order. For swipe alternatives on the web, expose
actions directly. The [swipe interaction](https://m3.material.io/components/lists/specs)
is specific to Android Views. See [list accessibility](https://m3.material.io/components/lists/accessibility).
