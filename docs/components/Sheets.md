# BottomSheet / SideSheet

The default modal sheets appear over a 32% scrim, on surface-container-low at elevation 1.
Modal sheets lock body scrolling and trap focus. Set `variant="standard"` to
place the surface in the page layout and keep the rest of the page interactive.
Both modes stay mounted through their exit animation.

## Import

```tsx
import {BottomSheet, SideSheet} from "react-material-expressive";
```

## API

```ts
interface BottomSheetProps {
  children?: ReactNode;
  className?: string;
  label?: string; // accessible name
  dragHandle?: boolean; // M3 32x4 handle (default true, visual only)
  variant?: "standard" | "modal";
  isVisible?: boolean;
  onClose?: () => void;
}

interface SideSheetProps {
  children?: ReactNode;
  className?: string;
  closeButton?: boolean | ReactNode; // true = default X icon button
  variant?: "standard" | "modal";
  isVisible?: boolean;
  labels?: SideSheetLabels; // accessible names
  onClose?: () => void;
  title?: ReactNode; // title-large header
}

interface SideSheetLabels {
  label?: string; // fallback accessible name
  close?: string; // default close button aria-label (default "Close")
}
```

- BottomSheet: extra-large top corners, max width 640, 72dp top margin,
  slides from the bottom. The 32×4 drag handle is `on-surface-variant`
  (full opacity, per token) with 16dp padding above/below.
- SideSheet: docked right, 360px (400 on ≥sm; max-width 400), large start
  corners, slides from the right. The `title` headline is `on-surface-variant`
  (M3 side-sheet color role), not on-surface.

## Example

```tsx
<BottomSheet label="Share" isVisible={open} onClose={() => setOpen(false)}>
    <List>…</List>
</BottomSheet>

<SideSheet closeButton isVisible={open} onClose={close} title="Filters">
    …
</SideSheet>
```

## Layout

Modal sheets close through `onClose` on Escape or scrim click. Standard
sheets have no scrim. Provide a close control when dismissal is needed.
The bottom sheet has 72dp of clearance above it, changing to 56dp above
and on both sides on viewports wider than 640px. The visual handle
does not implement dragging.
