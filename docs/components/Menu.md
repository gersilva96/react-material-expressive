# Menu

The [M3 Expressive vertical menu](https://m3.material.io/components/menus/specs)
provides standard and vibrant color schemes, grouping with gaps or dividers,
one- and two-line items, and nested menus. The host positions and mounts it.
Dropdown, OverflowMenu, ToggleThemeMenu and SplitButton use this surface.

## Import

```tsx
import {Menu} from "react-material-expressive";
```

## API

```ts
interface MenuProps {
  "aria-label"?: string;
  "aria-labelledby"?: string;
  autoFocus?: boolean | "last"; // first by default
  id?: string;
  children?: ReactNode; // Menu.Item list
  className?: string; // host positioning
  exiting?: boolean; // true while the close animation plays
  onClose?: () => void; // items call it on activation; Escape/Tab too
  up?: boolean; // reveal upward (anchored above the trigger)
  vibrant?: boolean; // tertiary-based scheme instead of standard
}

interface MenuItemProps {
  badge?: boolean | string; // trailing error badge (string = count/label)
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  keepOpen?: boolean; // don't close the menu on activation
  label?: ReactNode;
  supportingText?: ReactNode; // body-small, announced as a description
  leftElement?: ReactNode; // 20px leading box (use icon size 20)
  onClick?: MouseEventHandler<HTMLButtonElement>;
  rightElement?: ReactNode; // trailing shortcut text (label-large) or 20px icon
  selected?: boolean; // tertiary-container fill + corner-medium
}

interface MenuGroupProps {
  children?: ReactNode; // Menu.Item list (and nested Menu.Sub)
  className?: string;
}

interface MenuLabelProps {
  children?: ReactNode; // section label text (label-large)
  className?: string;
  leftElement?: ReactNode; // optional 20px leading icon
}

interface MenuDividerProps {
  className?: string;
}

interface MenuSubProps {
  children?: ReactNode; // submenu content (Menu.Item / nested Menu.Sub)
  className?: string;
  disabled?: boolean;
  label?: ReactNode;
  supportingText?: ReactNode; // body-small, announced as a description
  leftElement?: ReactNode; // 20px leading box
}
```

`Menu.Sub` opens a nested menu to the side (rendered in a portal so it
escapes the surface clip): on hover, Right/Enter, or click; closes on
Left/Escape (focus returns to the trigger). A leaf activation anywhere
dismisses the whole chain. The trigger keeps the on-surface state layer
while open (the M3E active state) and shows a trailing chevron.

Group items two ways — the M3 menu anatomy lists both "Gap" and "Divider"
as optional parts:

- **With a gap** — wrap each cluster in `Menu.Group`. Each group renders as
  its own surface (corner-large, its own elevation) and the menu stacks them
  with a 2dp gap. First/last items round against their own group's corner.
- **With a divider / label** — interleave `Menu.Divider` (1px
  `outline-variant`, inset) and `Menu.Label` (section header, 32 tall,
  `on-surface-variant` / `on-tertiary-container`) as flat children of
  `Menu`, separating groups within a single surface.

Either way the keyboard treats the whole menu as one list (arrows move
across groups).

## Anatomy & behaviour

- Container: corner-large (16), `surface-container-low` (standard) or
  `tertiary-container` (`vibrant`), elevation 3, width clamped 112–280dp.
  With `Menu.Group` children the container is instead a transparent stack:
  each group is its own surface (same tokens) and they sit 2dp apart.
- Item: 48 tall, inset state layer (corner extra-small) with `label-large`,
  20dp leading/trailing icons, 12dp padding. First/last items round their
  outer corner to corner-medium (concentric with the container); `selected`
  morphs the state layer to corner-medium with a tertiary fill.
- [Keyboard navigation](https://m3.material.io/components/menus/accessibility)
  starts on the first item. ArrowUp on a closed trigger starts on the last
  item. Hover-opened submenus leave focus in the parent. Arrows wrap across
  groups, including disabled items, which cannot be activated. Home and End
  jump to the edges. Type to match primary labels or repeat an initial to
  cycle among matching labels. Escape closes one level. Tab closes the chain.
- Each primary label names its item. `supportingText` appears on a second
  line and is announced separately. Keep icons decorative and avoid nesting
  interactive controls inside menu items.

## Example

```tsx
<Menu onClose={close}>
  <Menu.Item
    label="Profile"
    supportingText="Personal information"
    leftElement={<MaterialSymbol name="person" size={20} />}
  />
  <Menu.Item label="Settings" selected onClick={openSettings} />
  <Menu.Item disabled label="Workspace" />
</Menu>
```

Grouped with a gap (separate surfaces):

```tsx
<Menu onClose={close}>
  <Menu.Group>
    <Menu.Item label="Italic" />
    <Menu.Item label="Bold" selected />
    <Menu.Item label="Underline" />
  </Menu.Group>
  <Menu.Group>
    <Menu.Item label="Cut" rightElement="⌘X" />
    <Menu.Item label="Copy" rightElement="⌘C" />
  </Menu.Group>
</Menu>
```

## Gotchas

- Anchorless: wrap it in a positioned element and control mount/unmount
  (e.g. via `useDismissable`) yourself, or use `Dropdown` which does this.
  The built-in anchored menus (`Dropdown`, `OverflowMenu`, `SplitButton`) and
  `Menu.Sub` all render in a portal on `document.body`, placed by the shared
  internal `usePopoverPosition` helper (fixed positioning with viewport
  flip/shift), so they escape `overflow` ancestors.
- Use `selected={true}` or `selected={false}` for each selection option. The
  role is `menuitemradio` by default and `menuitemcheckbox` with `keepOpen`.
  The caller manages checked values. Omit `selected` for a regular `menuitem`.
