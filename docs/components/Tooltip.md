# Tooltip

[Plain tooltips](https://m3.material.io/components/tooltips/specs) describe a control briefly. Rich tooltips can include a short subhead, longer text, links and up to two text buttons.

## Examples

```tsx
import {Button, IconButton, Tooltip} from "react-material-expressive";

<Tooltip text="Add this photo to favorites">
  <IconButton aria-label="Favorite" icon={star} variant="standard" />
</Tooltip>

<Tooltip variant="rich" persistent title="Offline mode"
  text="Save recent files on this device for offline editing."
  action={<>
    <Button variant="text">Dismiss</Button>
    <Button variant="text" onClick={save}>Save files</Button>
  </>}>
  <Button>Offline options</Button>
</Tooltip>
```

## API

```ts
interface TooltipProps {
  action?: ReactNode; // rich actions, rendered only while open
  bottomLeft?: boolean;
  bottomRight?: boolean;
  topLeft?: boolean;
  topRight?: boolean;
  children?: ReactNode; // one focusable trigger
  className?: string;
  defaultOpen?: boolean; // initial state for persistent rich tooltips
  persistent?: boolean; // rich only
  text?: ReactNode;
  title?: ReactNode; // rich subhead
  variant?: "plain" | "rich"; // default plain
}
```

## Behavior and accessibility

- [Transient tooltips](https://m3.material.io/components/tooltips/guidelines) open on hover, focus or a 500ms touch hold. After leaving the region they linger for 1.5 seconds unless another tooltip opens or the user dismisses them. A persistent rich tooltip opens on click or with `defaultOpen`. Close it by activating the trigger again, interacting elsewhere, selecting an action or pressing Escape.
- The default placement is above the trigger for plain and below it for rich, aligned with the start edge. A corner flag changes that preference. The fixed surface flips or shifts to fit the viewport. It stays adjacent in DOM order for Tab navigation. Transformed ancestors can change the fixed containing block.
- Use a single element that forwards ARIA attributes. Give it an accessible name. The tooltip appends its description IDs to existing `aria-describedby` values. Rich actions stay outside that description and follow the trigger in focus order. Escape from an action returns focus to the trigger.
- Informational content has the tooltip role. Rich help with actions uses a labelled group so its buttons are navigable without trapping focus. See [accessibility guidance](https://m3.material.io/components/tooltips/accessibility).
