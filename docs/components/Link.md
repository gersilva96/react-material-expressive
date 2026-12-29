# LinkBox / LinkContainer

`LinkBox` renders a native anchor with an underline at rest, so its
meaning does not depend on color. The default `primary` text on `surface`
meets 7:1 in both themes. Recheck contrast on custom backgrounds.
The current page (`active`) gets a heavier underline and `aria-current="page"`.
`LinkContainer` wraps cards or media without adding text styling.

## Import

```tsx
import {LinkBox, LinkContainer} from "react-material-expressive";
```

## API

```ts
interface LinkBoxProps extends ComponentProps<"a"> {
  active?: boolean; // explicit current-page (heavier underline); else derived
  currentPath?: string; // pathname from YOUR router
}
type LinkContainerProps = ComponentProps<"a">;
```

## Examples

```tsx
<p>Read the <LinkBox href="/guidelines">guidelines</LinkBox>.</p>
<LinkBox currentPath={pathname} href="/docs">Docs</LinkBox>

<LinkContainer aria-label="Open article" href="/post/42">
    <Card variant="outlined">…</Card>
</LinkContainer>
```

## Gotchas

- Client-side routing: intercept `onClick` (preventDefault + router.push)
  or wrap with your framework's Link passing these as children styles.
- `LinkBox` inherits font size; set type scale via `className`.
