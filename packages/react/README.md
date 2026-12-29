# Material Expressive for React

[![npm version](https://img.shields.io/npm/v/react-material-expressive)](https://www.npmjs.com/package/react-material-expressive)

[Material Expressive](https://github.com/gersilva96/react-material-expressive#readme)
provides Material 3 Expressive components for the web. Its React package,
`react-material-expressive`, includes TypeScript declarations, precompiled
CSS and support for server rendering.

[Live demo](https://react-material-expressive.vercel.app/) ·
[Storybook](https://react-material-expressive-storybook.vercel.app/) ·
[Component catalog](#component-catalog) ·
[Theming](#theming) · [Internationalization](#internationalization-i18n)

## Installation

Use Node.js 20 or later and React 19 or later. In an existing React app, run

```bash
npm install react-material-expressive
```

The package expects `react` and `react-dom` as peer dependencies. It includes
the shared styles and implementation, so you can use it without configuring
Tailwind or a theme provider.

## Quickstart

Import the stylesheet once in your application entry or root layout. Import
the components you need from the package root.

```tsx
import "react-material-expressive/styles.css";
import {Button, Card, Switch} from "react-material-expressive";

export function NotificationSettings() {
  return (
    <Card variant="elevated">
      <Card.Body>
        <Switch defaultChecked label="Email notifications" />
      </Card.Body>
      <Card.Footer className="justify-end">
        <Button variant="text">Cancel</Button>
        <Button>Save</Button>
      </Card.Footer>
    </Card>
  );
}
```

The JavaScript entries include `"use client"`, so you can import the
components from React Server Components.

If TypeScript reports `TS2882` on the stylesheet import, add this declaration
to a `styles.d.ts` file included by your app's `tsconfig.json`. This lets
TypeScript recognize the import while your bundler loads the CSS.

```ts
declare module "react-material-expressive/styles.css";
```

### Exports

| Import                                   | Contents                                                                                                                                     |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `react-material-expressive`              | Components, elements and layout primitives in ESM and CommonJS, with TypeScript declarations                                                 |
| `react-material-expressive/styles.css`   | Compiled styles and default theme values                                                                                                     |
| `react-material-expressive/theme.css`    | Optional Tailwind v4 theme mappings                                                                                                          |
| `react-material-expressive/llms.txt`     | [Documentation index](https://github.com/gersilva96/react-material-expressive/blob/main/llms.txt) with links to the bundled component guides |
| `react-material-expressive/package.json` | Package metadata and version                                                                                                                 |

## Theming

The stylesheet defines a light color scheme on `:root` and a dark scheme
under `.dark` or `[data-theme="dark"]`. Both use the same Material token names.

Use `ToggleTheme` or `ToggleThemeMenu` to change the theme. They set
`data-theme` on `<html>` and save the choice in `localStorage` when available.

```tsx
import {ToggleTheme} from "react-material-expressive";

export function ThemeControl() {
  return <ToggleTheme />;
}
```

### Custom themes (cascade override)

Load your overrides after `styles.css`. You can change a single pair of
tokens or paste a full [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/)
export.

```css
:root {
  --md-sys-color-primary: #006a60;
  --md-sys-color-on-primary: #ffffff;
}
```

To theme part of a page, use a class on a container in place of `:root`.
Components inside it inherit the new values.

### Typography

The type scale runs from `text-display-large` to `text-label-small`.
Load fonts in your application and set the brand and plain typeface tokens.

```css
:root {
  --md-ref-typeface-brand: "Google Sans", system-ui, sans-serif;
  --md-ref-typeface-plain: "Google Sans Text", system-ui, sans-serif;
}
```

### Extending with your own Tailwind (optional)

To use utilities like `bg-primary`, `text-on-surface` or `rounded-extra-large`
in your own markup, add the theme partial to your Tailwind v4 entry.

```css
@import "tailwindcss";
@import "react-material-expressive/theme.css";
```

Keep the `styles.css` import for the compiled components and token values.
The `@theme inline` mappings resolve variables on each element, including
inside scoped themes. The partial also registers Tailwind's `dark:` variant
for the same `.dark` and `[data-theme="dark"]` selectors.

## Icons

Pass a React node to an icon prop such as `icon`, `iconLeft` or `iconRight`.
You can use your own SVGs or load [Material Symbols](https://fonts.google.com/icons)
for the `MaterialSymbol` helper.

```html
<link
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
  rel="stylesheet" />
```

```tsx
import {Button, MaterialSymbol} from "react-material-expressive";

export function NewButton() {
  return (
    <Button iconLeft={<MaterialSymbol name="add" size={18} />}>New</Button>
  );
}
```

## Images and links

`Avatar`, `Img` and `Stories.User` support native images and custom media.
For custom rendering, `render` takes priority over `image`, followed by
`children` and the native `<img>` fallback. For example, a Next.js app can
pass its own image component.

```tsx
"use client";

import Image from "next/image";
import {Avatar} from "react-material-expressive";

export function ProfilePhoto({photo}: {photo: string}) {
  return (
    <Avatar
      alt="Ada"
      src={photo}
      render={({src, alt, className, style}) => (
        <Image
          alt={alt}
          className={className}
          fill
          src={src ?? photo}
          style={style}
        />
      )}
    />
  );
}
```

Navigation components render native links. Set `active` explicitly or pass
`currentPath` to derive the active state. Use `onClick` or a wrapper to
integrate a client-side router.

## State layers, disabled, motion

- The `.state-layer` class uses 8% opacity on hover and 12% on focus or press.
- Disabled controls use the `on-surface` color at 12% opacity for the
  container and 38% for content.
- Overlays stay mounted during exit animations. See the
  [motion guide](https://github.com/gersilva96/react-material-expressive/blob/main/FOUNDATIONS.md#motion)
  for timing and easing.

## Internationalization (i18n)

Use `labels` to override individual English strings and accessible names.
Use `locale` on date pickers for localized formatting. On time pickers, set
`hourCycle` to `12` or `24` and translate the controls with `labels`.

```tsx
import {SearchInput} from "react-material-expressive";

export function PhotoSearch() {
  return (
    <SearchInput
      clearable
      labels={{placeholder: "Buscar fotos", clear: "Borrar búsqueda"}}
    />
  );
}
```

Components with a `labels` prop export a type such as `DatePickerLabels` or
`TimePickerLabels`. When migrating older code, use the following prop names.

| Component                            | Old prop      | New                      |
| ------------------------------------ | ------------- | ------------------------ |
| FABMenu                              | `label`       | `labels={{open}}`        |
| SplitButton                          | `menuLabel`   | `labels={{menu}}`        |
| SearchInput                          | `placeholder` | `labels={{placeholder}}` |
| Slider / SliderDual                  | `aria-label`  | `labels={{label}}`       |
| Progress / Circle / LoadingIndicator | `aria-label`  | `labels={{label}}`       |
| Amount                               | `aria-label`  | `labels={{label}}`       |
| Loading                              | `label`       | `labels={{label}}`       |

Set theme names through the `themes` list of `ToggleThemeMenu` (an array of
`{id, label}` objects). Use `labels.scrollArea` to translate the accessible
name of a scrollable [table](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Table.md#keyboard-access).

## Component catalog

| Family            | Docs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Buttons           | [Button](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Button.md) · [ButtonGroup](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/ButtonGroup.md) · [ButtonGroupConnected](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/ButtonGroupConnected.md) · [IconButton](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/IconButton.md) · [FAB / ExtendedFAB](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/FAB.md) · [FABMenu](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/FABMenu.md) · [SplitButton](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/SplitButton.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Communication     | [Badge](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Badge.md) · [Progress / Circle](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Progress.md) · [LoadingIndicator](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/LoadingIndicator.md) · [Snackbar](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Snackbar.md) · [Tooltip](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Tooltip.md) · [Loading](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Loading.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Containment       | [Card](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Card.md) · [Dialog](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Dialog.md) · [Sheets](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Sheets.md) · [Divider](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Divider.md) · [List](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/List.md) · [Table](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Table.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Selection & input | [Checkbox](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Checkbox.md) · [Radio](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Radio.md) · [Switch](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Switch.md) · [Chips](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Chips.md) · [Slider / SliderDual](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Slider.md) · [TextField](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/TextField.md) · [Select](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Select.md) · [Combobox](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Combobox.md) · [Amount](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Amount.md) · [DatePicker](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/DatePicker.md) · [ScrollField](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/ScrollField.md) · [TimePicker](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/TimePicker.md) |
| Navigation        | [NavigationBar](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/NavigationBar.md) · [NavigationRail](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/NavigationRail.md) · [TopAppBar](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/TopAppBar.md) · [Toolbars](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Toolbar.md) · [Tabs](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Tabs.md) · [Link](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Link.md) · [Search](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Search.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Menus             | [Menu](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Menu.md) · [Dropdown](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Dropdown.md) · [OverflowMenu](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/OverflowMenu.md) · [ToggleTheme](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/ToggleTheme.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Media & showcase  | [Avatar](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Avatar.md) · [AvatarStack](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/AvatarStack.md) · [Img](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Img.md) · [MediaFrame](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/MediaFrame.md) · [Carousel](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Carousel.md) · [Gallery](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Gallery.md) · [Stories](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Stories.md) · [Video](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Video.md) · [Perspective](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Perspective.md) · [Blob](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Blob.md)                                                                                                                                                                                                                                          |
| Text & icons      | [TextElement](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/TextElement.md) · [Icon](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Icon.md) · [MaterialSymbol](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/MaterialSymbol.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Layout            | [Layers](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Layers.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

### Expressive-only

The [component matrix](https://github.com/gersilva96/react-material-expressive/blob/main/material/components.md)
maps Material families to the React API. For patterns retired from the
Expressive specification, use the following alternatives.

| Previous component | Expressive alternative                                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| NavigationDrawer   | Expanded [NavigationRail](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/NavigationRail.md)                 |
| BottomAppBar       | [DockedToolbar](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/Toolbar.md)                                  |
| SegmentedButtons   | [ButtonGroupConnected](https://github.com/gersilva96/react-material-expressive/blob/main/docs/components/ButtonGroupConnected.md) with toggles |

The Expressive API also retires the FAB `surface` color and small size,
the Slider `classic` prop, the `baseline` prop on medium and large top app
bars, and the NavigationBar `tall` height. For changes to search, chips,
lists and form fields, see the [v2.0.0 migration notes](https://github.com/gersilva96/react-material-expressive/blob/v2.0.0/CHANGELOG.md#200---2026-12-22).

## Versioning

The package follows [Semantic Versioning](https://semver.org/).
The [React changelog](https://github.com/gersilva96/react-material-expressive/blob/main/CHANGELOG.md)
includes migration notes for breaking changes.

## Contributing

See the [monorepo overview](https://github.com/gersilva96/react-material-expressive#readme)
and the [contribution guide](https://github.com/gersilva96/react-material-expressive/blob/main/CONTRIBUTING.md)
for local setup, tests and packaging.

## License

[MIT](https://github.com/gersilva96/react-material-expressive/blob/main/LICENSE)
