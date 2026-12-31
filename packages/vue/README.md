# Material Expressive for Vue

[![npm version](https://img.shields.io/npm/v/vue-material-expressive)](https://www.npmjs.com/package/vue-material-expressive)

[Material Expressive](https://github.com/gersilva96/material-expressive#readme)
provides Material 3 Expressive components for the web. Its Vue package,
`vue-material-expressive`, includes TypeScript declarations, precompiled
CSS and support for server rendering.

[Live demo](https://vue-material-expressive.vercel.app/) ·
[Storybook](https://vue-material-expressive-storybook.vercel.app/) ·
[Component catalog](#component-catalog) ·
[Theming](#theming) · [Internationalization](#internationalization-i18n)

## Installation

Use Node.js 20 or later and Vue 3.5 or later in the Vue 3 series.
In an existing Vue app, run

```bash
npm install vue-material-expressive
```

The package expects `vue` as a peer dependency. It includes the shared styles
and implementation, so you can use it without configuring Tailwind or a
theme provider.

## Quickstart

Import the stylesheet once in your application entry point. In Nuxt, you
can register it globally in the `css` array in `nuxt.config.ts` instead.

```ts
import "vue-material-expressive/styles.css";
```

Import the components you need from the package root. This example binds
the switch to a Vue ref and uses the default slots of the card components.

```vue
<script setup lang="ts">
import {ref} from "vue";
import {Button, Card, Switch} from "vue-material-expressive";

const notifications = ref(true);
</script>

<template>
  <Card variant="elevated">
    <Card.Body>
      <Switch v-model:checked="notifications" label="Email notifications" />
    </Card.Body>
    <Card.Footer class="justify-end">
      <Button variant="text">Cancel</Button>
      <Button>Save</Button>
    </Card.Footer>
  </Card>
</template>
```

Use `v-model` for values, `v-model:checked` for switches, radios and checkboxes,
`v-model:selected` for tabs and `v-model:open` for dialogs. For uncontrolled
state, supply an initial value such as `defaultChecked`.

If TypeScript reports `TS2882` for the stylesheet in Vite, include
[`vite/client`](https://vite.dev/guide/features.html#client-types) in
`compilerOptions.types` alongside your existing types. You can also add
this declaration to a `styles.d.ts` file included by your app's `tsconfig.json`.

```ts
declare module "vue-material-expressive/styles.css";
```

### Exports

| Import                                   | Contents |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `vue-material-expressive`              | Components, elements and layout primitives in ESM and CommonJS, with TypeScript declarations |
| `vue-material-expressive/styles.css`   | Compiled styles and default theme values |
| `vue-material-expressive/theme.css`    | Optional Tailwind v4 theme mappings |
| `vue-material-expressive/llms.txt`     | [Documentation index](https://github.com/gersilva96/material-expressive/blob/main/packages/vue/llms.txt) with links to the bundled component guides |
| `vue-material-expressive/package.json` | Package metadata and version |

## Theming

The stylesheet defines a light color scheme on `:root` and a dark scheme
under `.dark` or `[data-theme="dark"]`. Both use Material Theme Builder
palettes with selected tones adjusted for enhanced text contrast. Check
[text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html)
again when replacing the default colors or changing the surfaces behind text.

Use `ToggleTheme` or `ToggleThemeMenu` to change the theme. They set
`data-theme` on `<html>` and save the choice in `localStorage` when available.

```vue
<script setup lang="ts">
import {ToggleTheme} from "vue-material-expressive";
</script>

<template>
  <ToggleTheme />
</template>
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
@import "vue-material-expressive/theme.css";
```

Keep the `styles.css` import for the compiled components and token values.
The `@theme inline` mappings resolve variables on each element, including
inside scoped themes. The partial also registers Tailwind's `dark:` variant
for the same `.dark` and `[data-theme="dark"]` selectors.

## Icons

Use a named slot such as `iconLeft` or `iconRight` on `Button`. Vue TSX also accepts VNodes.
You can use your own SVGs or load [Material Symbols](https://fonts.google.com/icons)
for the `MaterialSymbol` helper.

```html
<link
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
  rel="stylesheet" />
```

```vue
<script setup lang="ts">
import {Button, MaterialSymbol} from "vue-material-expressive";
</script>

<template>
  <Button>
    <template #iconLeft>
      <MaterialSymbol name="add" :size="18" />
    </template>
    New
  </Button>
</template>
```

## Images and links

`Avatar`, `Img` and `Stories.User` support native images and custom media.
For custom rendering, `render` takes priority over `image`, followed by the
default slot and the native `<img>` fallback. A render function receives
the resolved URL, alt text, classes and styles.

```vue
<script setup lang="ts">
import {h} from "vue";
import {Avatar, type AvatarProps} from "vue-material-expressive";

defineProps<{photo: string}>();

const renderPhoto: NonNullable<AvatarProps["render"]> = (media) =>
  h("img", {...media, loading: "lazy"});
</script>

<template>
  <Avatar alt="Ada" :src="photo" :render="renderPhoto" />
</template>
```

Navigation items render native links. Set `active` explicitly or pass
`currentPath` to derive the active state. Use `@click` or a wrapper to
integrate a client-side router.

## State layers, disabled, motion

- The `.state-layer` class uses 8% opacity on hover and 12% on focus or press.
- Disabled controls use the `on-surface` color at 12% opacity for the
  container and 38% for content.
- Overlays stay mounted during exit animations. See the
  [motion guide](https://github.com/gersilva96/material-expressive/blob/main/FOUNDATIONS.md#motion)
  for timing and easing.

## Internationalization (i18n)

Use `labels` to override individual English strings and accessible names.
Use `locale` on date pickers for localized formatting. On time pickers, set
`hourCycle` to `12` or `24` and translate the controls with `labels`.

```vue
<script setup lang="ts">
import {SearchInput} from "vue-material-expressive";
</script>

<template>
  <SearchInput
    clearable
    :labels="{placeholder: 'Buscar fotos', clear: 'Borrar búsqueda'}"
  />
</template>
```

Components with a `labels` prop export types such as `DatePickerLabels` or
`TimePickerLabels`. Use Vue's `:` shorthand to pass an object.

| Component                            | Label                 | Vue binding |
| ------------------------------------ | --------------------- | ---------------------------------------------- |
| FABMenu                              | Open action           | `:labels="{open: 'Abrir'}"` |
| SplitButton                          | Menu action           | `:labels="{menu: 'Opciones'}"` |
| SearchInput                          | Placeholder           | `:labels="{placeholder: 'Buscar'}"` |
| Slider / SliderDual                  | Accessible name       | `:labels="{label: 'Volumen'}"` |
| Progress / Circle / LoadingIndicator | Accessible name       | `:labels="{label: 'Progreso'}"` |
| Amount                               | Group name            | `:labels="{label: 'Cantidad'}"` |
| Loading                              | Status text           | `:labels="{label: 'Cargando'}"` |

Set theme names through the `themes` list of `ToggleThemeMenu` (an array of
`{id, label}` objects). Use `labels.scrollArea` to translate the accessible
name of a scrollable [table](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Table.md).

## Component catalog

These links open the Vue guides on GitHub. The package includes the guides
for your installed version under `docs/components/`.

| Family            | Docs |
| ----------------- | --- |
| Buttons           | [Button](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Button.md) · [ButtonGroup](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/ButtonGroup.md) · [ButtonGroupConnected](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/ButtonGroupConnected.md) · [IconButton](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/IconButton.md) · [FAB / ExtendedFAB](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/FAB.md) · [FABMenu](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/FABMenu.md) · [SplitButton](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/SplitButton.md) |
| Communication     | [Badge](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Badge.md) · [Progress / Circle](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Progress.md) · [LoadingIndicator](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/LoadingIndicator.md) · [Snackbar](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Snackbar.md) · [Tooltip](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Tooltip.md) · [Loading](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Loading.md) |
| Containment       | [Card](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Card.md) · [Dialog](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Dialog.md) · [Sheets](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Sheets.md) · [Divider](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Divider.md) · [List](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/List.md) · [Table](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Table.md) |
| Selection & input | [Checkbox](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Checkbox.md) · [Radio](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Radio.md) · [Switch](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Switch.md) · [Chips](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Chips.md) · [Slider / SliderDual](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Slider.md) · [TextField](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/TextField.md) · [Select](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Select.md) · [Combobox](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Combobox.md) · [Amount](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Amount.md) · [DatePicker](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/DatePicker.md) · [ScrollField](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/ScrollField.md) · [TimePicker](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/TimePicker.md) |
| Navigation        | [NavigationBar](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/NavigationBar.md) · [NavigationRail](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/NavigationRail.md) · [TopAppBar](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/TopAppBar.md) · [Toolbars](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Toolbar.md) · [Tabs](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Tabs.md) · [Link](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Link.md) · [Search](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Search.md) |
| Menus             | [Menu](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Menu.md) · [Dropdown](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Dropdown.md) · [OverflowMenu](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/OverflowMenu.md) · [ToggleTheme](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/ToggleTheme.md) |
| Media & showcase  | [Avatar](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Avatar.md) · [AvatarStack](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/AvatarStack.md) · [Img](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Img.md) · [MediaFrame](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/MediaFrame.md) · [Carousel](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Carousel.md) · [Gallery](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Gallery.md) · [Stories](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Stories.md) · [Video](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Video.md) · [Perspective](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Perspective.md) · [Blob](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Blob.md) |
| Text & icons      | [TextElement](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/TextElement.md) · [Icon](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Icon.md) · [MaterialSymbol](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/MaterialSymbol.md) |
| Layout            | [Layers](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Layers.md) |

### Expressive-only

The [component matrix](https://github.com/gersilva96/material-expressive/blob/main/material/components.md)
tracks Material families across the project. For patterns retired from the
Expressive specification, use the following alternatives in Vue.

| Previous component | Expressive alternative |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| NavigationDrawer   | Expanded [NavigationRail](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/NavigationRail.md) |
| BottomAppBar       | [DockedToolbar](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Toolbar.md) |
| SegmentedButtons   | [ButtonGroupConnected](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/ButtonGroupConnected.md) with toggles |

The Vue API follows the Expressive variants. See the [FAB](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/FAB.md),
[Slider](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Slider.md)
and [NavigationBar](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/NavigationBar.md)
guides for examples.

## Versioning

The package follows [Semantic Versioning](https://semver.org/).
The [Vue changelog](https://github.com/gersilva96/material-expressive/blob/main/packages/vue/CHANGELOG.md)
tracks Vue releases independently.

## Contributing

See the [monorepo overview](https://github.com/gersilva96/material-expressive#readme)
and the [contribution guide](https://github.com/gersilva96/material-expressive/blob/main/CONTRIBUTING.md)
for local setup, tests and packaging.

## License

[MIT](https://github.com/gersilva96/material-expressive/blob/main/LICENSE)
