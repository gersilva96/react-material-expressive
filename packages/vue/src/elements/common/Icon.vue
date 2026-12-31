<script setup lang="ts">
import type {VNodeChild} from "vue";
import {copyContent} from "../../composables/control";
import {cn} from "../../utils/helpers";
defineOptions({inheritAttrs: false});
export interface IconProps {
  size?: number;
  icon?: VNodeChild;
  iconLeft?: VNodeChild;
  iconRight?: VNodeChild;
}
const props = withDefaults(defineProps<IconProps>(), {size: 24});
const names = ["iconLeft", "icon", "iconRight"] as const;
const content = (name: (typeof names)[number]) => copyContent(props[name]);
</script>
<template>
  <template v-for="name in names" :key="name">
    <span
      v-if="props[name] || $slots[name] || (name === 'icon' && $slots.default)"
      v-bind="$attrs"
      :class="cn('flex shrink-0 items-center justify-center leading-none')"
      :style="{width: size + 'px', height: size + 'px'}">
      <slot :name="name"
        ><slot v-if="name === 'icon' && $slots.default" /><component
          :is="() => content(name)"
          v-else
      /></slot>
    </span>
  </template>
</template>
