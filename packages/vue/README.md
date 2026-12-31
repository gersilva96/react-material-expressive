# Material Expressive for Vue

[![npm version](https://img.shields.io/npm/v/vue-material-expressive)](https://www.npmjs.com/package/vue-material-expressive)

Vue 3 components for Material 3 Expressive with TypeScript declarations,
precompiled CSS and server-side rendering support.

[Live demo](https://vue-material-expressive.vercel.app/) ·
[Storybook](https://vue-material-expressive-storybook.vercel.app/) ·
[Component guides](#guides) ·
[Changelog](https://github.com/gersilva96/material-expressive/blob/main/packages/vue/CHANGELOG.md)

## Installation

Use Node.js 20 or later and Vue 3.5 or later in the Vue 3 series.
In your Vue app, run

```sh
npm install vue-material-expressive
```

Import the stylesheet once in your app entry point. The compiled CSS includes
the components and shared design tokens. You can use it without Tailwind.

```ts
import "vue-material-expressive/styles.css";
```

If TypeScript reports a missing declaration for the CSS import in Vite,
include `vite/client` in `compilerOptions.types` alongside your other
[client types](https://vite.dev/guide/features.html#client-types).

In Nuxt, register the stylesheet in `nuxt.config.ts` to load it globally.
Use one of these two approaches to load the styles.

```ts
export default defineNuxtConfig({
  css: ["vue-material-expressive/styles.css"],
});
```

## Quickstart

This example uses a switch to control whether a button is enabled.

```vue
<script setup lang="ts">
import {ref} from "vue";
import {Button, Switch} from "vue-material-expressive";

const enabled = ref(false);
</script>

<template>
  <Switch v-model:checked="enabled" label="Enable editing" />
  <Button variant="tonal" :disabled="!enabled">Edit</Button>
</template>
```

## State and slots

Use the default slot for a button label and named slots such as `iconLeft` for
icons. Vue TSX also accepts VNodes. For two-way binding, use the model that
matches the component.

| Binding | Examples |
| --- | --- |
| `v-model` | Slider, Search.Input |
| `v-model:checked` | Switch, Radio, Checkbox |
| `v-model:selected` | TabsPrimary, TabsSecondary |
| `v-model:open` | Dialog |

For uncontrolled state, pass an initial value such as `defaultChecked`.
Keep the binding mode stable while the component is mounted.

## Theming and icons

Apply `.dark` or `data-theme="dark"` to the document root for dark mode.
If you use Tailwind CSS v4, the package also exports the theme mappings at
`vue-material-expressive/theme.css`. Keep the compiled stylesheet for the token values.

The library does not bundle fonts. Load Material Symbols Rounded when using
[MaterialSymbol](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/MaterialSymbol.md).

## Guides

The links below open the Vue guides on GitHub. The package also includes
the guides for your installed version under `docs/components/` and the index
at `vue-material-expressive/llms.txt`.

- [Amount](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Amount.md)
- [Avatar](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Avatar.md)
- [AvatarStack](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/AvatarStack.md)
- [Badge](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Badge.md)
- [Blob](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Blob.md)
- [Button](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Button.md)
- [ButtonGroup](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/ButtonGroup.md)
- [ButtonGroupConnected](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/ButtonGroupConnected.md)
- [Card](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Card.md)
- [Carousel](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Carousel.md)
- [Checkbox](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Checkbox.md)
- [Chips](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Chips.md)
- [Combobox](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Combobox.md)
- [DatePicker](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/DatePicker.md)
- [Dialog](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Dialog.md)
- [Divider](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Divider.md)
- [Dropdown](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Dropdown.md)
- [FAB](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/FAB.md)
- [FABMenu](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/FABMenu.md)
- [Gallery](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Gallery.md)
- [Icon](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Icon.md)
- [IconButton](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/IconButton.md)
- [Img](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Img.md)
- [Layers](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Layers.md)
- [Link](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Link.md)
- [List](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/List.md)
- [Loading](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Loading.md)
- [LoadingIndicator](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/LoadingIndicator.md)
- [MaterialSymbol](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/MaterialSymbol.md)
- [MediaFrame](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/MediaFrame.md)
- [Menu](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Menu.md)
- [NavigationBar](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/NavigationBar.md)
- [NavigationRail](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/NavigationRail.md)
- [OverflowMenu](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/OverflowMenu.md)
- [Perspective](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Perspective.md)
- [Progress](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Progress.md)
- [Radio](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Radio.md)
- [ScrollField](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/ScrollField.md)
- [Search](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Search.md)
- [Select](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Select.md)
- [Sheets](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Sheets.md)
- [Slider](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Slider.md)
- [Snackbar](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Snackbar.md)
- [SplitButton](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/SplitButton.md)
- [Stories](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Stories.md)
- [Switch](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Switch.md)
- [Table](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Table.md)
- [Tabs](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Tabs.md)
- [TextElement](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/TextElement.md)
- [TextField](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/TextField.md)
- [TimePicker](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/TimePicker.md)
- [ToggleTheme](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/ToggleTheme.md)
- [Toolbar](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Toolbar.md)
- [Tooltip](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Tooltip.md)
- [TopAppBar](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/TopAppBar.md)
- [Video](https://github.com/gersilva96/material-expressive/blob/main/docs/vue/components/Video.md)

## License

[MIT](https://github.com/gersilva96/material-expressive/blob/main/LICENSE)
