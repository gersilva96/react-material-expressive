# Material Expressive for Vue

Local preview for Vue 3.5. Install the checked archive with npm and load
`vue-material-expressive/styles.css` once. The compiled CSS includes the
shared design tokens. Consumers can also import the raw Tailwind theme
from `vue-material-expressive/theme.css`. Supply the Material Symbols font
when using ligature icons.

```vue
<script setup lang="ts">
import {Button, MaterialSymbol} from "vue-material-expressive";
import "vue-material-expressive/styles.css";
</script>
<template>
  <Button variant="tonal">
    <template #iconLeft><MaterialSymbol name="add" /></template>
    Create
  </Button>
</template>
```

## State and slots

Use Vue slots for content and icons. Vue TSX also accepts VNodes. Use
`v-model` for values, `v-model:checked` for switches, radios and checkboxes,
`v-model:selected` for tabs and `v-model:open` for modal controls. For
uncontrolled state provide the initial default once. Keep the binding mode
stable while a control is mounted.

## Guides
- [Amount](docs/components/Amount.md)
- [Avatar](docs/components/Avatar.md)
- [AvatarStack](docs/components/AvatarStack.md)
- [Badge](docs/components/Badge.md)
- [Blob](docs/components/Blob.md)
- [Button](docs/components/Button.md)
- [ButtonGroup](docs/components/ButtonGroup.md)
- [ButtonGroupConnected](docs/components/ButtonGroupConnected.md)
- [Card](docs/components/Card.md)
- [Carousel](docs/components/Carousel.md)
- [Checkbox](docs/components/Checkbox.md)
- [Chips](docs/components/Chips.md)
- [Combobox](docs/components/Combobox.md)
- [DatePicker](docs/components/DatePicker.md)
- [Dialog](docs/components/Dialog.md)
- [Divider](docs/components/Divider.md)
- [Dropdown](docs/components/Dropdown.md)
- [FAB](docs/components/FAB.md)
- [FABMenu](docs/components/FABMenu.md)
- [Gallery](docs/components/Gallery.md)
- [Icon](docs/components/Icon.md)
- [IconButton](docs/components/IconButton.md)
- [Img](docs/components/Img.md)
- [Layers](docs/components/Layers.md)
- [Link](docs/components/Link.md)
- [List](docs/components/List.md)
- [Loading](docs/components/Loading.md)
- [LoadingIndicator](docs/components/LoadingIndicator.md)
- [MaterialSymbol](docs/components/MaterialSymbol.md)
- [MediaFrame](docs/components/MediaFrame.md)
- [Menu](docs/components/Menu.md)
- [NavigationBar](docs/components/NavigationBar.md)
- [NavigationRail](docs/components/NavigationRail.md)
- [OverflowMenu](docs/components/OverflowMenu.md)
- [Perspective](docs/components/Perspective.md)
- [Progress](docs/components/Progress.md)
- [Radio](docs/components/Radio.md)
- [ScrollField](docs/components/ScrollField.md)
- [Search](docs/components/Search.md)
- [Select](docs/components/Select.md)
- [Sheets](docs/components/Sheets.md)
- [Slider](docs/components/Slider.md)
- [Snackbar](docs/components/Snackbar.md)
- [SplitButton](docs/components/SplitButton.md)
- [Stories](docs/components/Stories.md)
- [Switch](docs/components/Switch.md)
- [Table](docs/components/Table.md)
- [Tabs](docs/components/Tabs.md)
- [TextElement](docs/components/TextElement.md)
- [TextField](docs/components/TextField.md)
- [TimePicker](docs/components/TimePicker.md)
- [ToggleTheme](docs/components/ToggleTheme.md)
- [Toolbar](docs/components/Toolbar.md)
- [Tooltip](docs/components/Tooltip.md)
- [TopAppBar](docs/components/TopAppBar.md)
- [Video](docs/components/Video.md)
