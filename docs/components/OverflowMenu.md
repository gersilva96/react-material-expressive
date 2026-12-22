# OverflowMenu

An Expressive [Menu](Menu.md) anchored to a corner of its trigger, defaulting
to the bottom right. Shares the rounded surface, level 3 elevation and
optional vibrant color scheme of Dropdown.

## Import

```tsx
import {OverflowMenu} from "react-material-expressive";
```

## API

```ts
interface OverflowMenuProps {
  bottomLeft?: boolean;
  bottomRight?: boolean;
  topLeft?: boolean;
  topRight?: boolean;
  children?: ReactNode; // trigger (usually an IconButton)
  className?: string;
  menu?: ReactNode; // OverflowMenu.Item list
  menuClassName?: string;
  vibrant?: boolean;
}

type OverflowMenuItemProps = MenuItemProps; // see Menu.md
```

## Example

```tsx
<OverflowMenu
  bottomRight
  menu={
    <>
      <OverflowMenu.Item
        label="Share"
        leftElement={<MaterialSymbol name="share" />}
      />
      <OverflowMenu.Item badge="2" label="Comments" />
    </>
  }>
  <IconButton
    aria-label="More"
    icon={<MaterialSymbol name="more_vert" />}
    variant="standard"
  />
</OverflowMenu>
```

## Gotchas

- Position flags are booleans expressing a **preferred** placement; with none
  set it falls back to bottomRight. The menu renders in a portal on
  `document.body` (fixed-positioned), so it escapes `overflow` ancestors, and
  flips to the opposite side / shifts to stay in the viewport when the
  preferred placement doesn't fit; it tracks the trigger on scroll/resize.
- Closes on outside click, item click and Escape.

- ArrowDown opens on the first item. ArrowUp opens on the last. Escape
  returns focus to the trigger. Items support `supportingText` and follow
  the [shared menu keyboard and selection rules](Menu.md).
