<script setup lang="ts">
import {ref, computed, type VNodeChild} from "vue";
import Icon from "../../elements/common/Icon.vue";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
export type ButtonVariant =
  | "filled"
  | "tonal"
  | "outlined"
  | "elevated"
  | "text";

/** M3 Expressive button sizes: 32 / 40 / 56 / 96 / 136. */
export type ButtonSize = "xs" | "s" | "m" | "l" | "xl";

/** M3 Expressive button shapes: round (full) or square (per-size). */
export type ButtonShape = "round" | "square";

interface SizeConfig {
  /** .btn size class + symmetric padding (M3 Expressive spec). */
  classes: string;
  icon: number;
  /** Square-shape radius for the size; pressing morphs round↔square. */
  round: string;
  square: string;
}

const SIZES: Record<ButtonSize, SizeConfig> = {
  xs: {
    classes: "sizeXs px-3",
    icon: 20,
    round: "rounded-[16px] active:rounded-small",
    square: "rounded-medium active:rounded-small",
  },
  s: {
    classes: "sizeS px-4",
    icon: 20,
    round: "rounded-[20px] active:rounded-small",
    square: "rounded-medium active:rounded-small",
  },
  m: {
    classes: "sizeM px-6",
    icon: 24,
    round: "rounded-[28px] active:rounded-medium",
    square: "rounded-large active:rounded-medium",
  },
  l: {
    classes: "sizeL px-12",
    icon: 32,
    round: "rounded-[48px] active:rounded-large",
    square: "rounded-extra-large active:rounded-large",
  },
  xl: {
    classes: "sizeXl px-16",
    icon: 40,
    round: "rounded-[68px] active:rounded-large",
    square: "rounded-extra-large active:rounded-large",
  },
};

/** Toggle colors (M3 Expressive buttons spec; the text variant has no
 * toggle — its color set ships no unselected/selected tokens). */
const TOGGLE_COLORS: Record<
  Exclude<ButtonVariant, "text">,
  {off: string; on: string}
> = {
  elevated: {
    off: "bg-surface-container-low text-primary",
    on: "bg-primary text-on-primary",
  },
  filled: {
    off: "bg-surface-container text-on-surface-variant",
    on: "bg-primary text-on-primary",
  },
  tonal: {
    off: "bg-secondary-container text-on-secondary-container",
    on: "bg-secondary text-on-secondary",
  },
  outlined: {
    off: "border-outline bg-transparent text-on-surface-variant",
    on: "border-transparent bg-inverse-surface text-inverse-on-surface",
  },
};
export interface ButtonProps {
  iconLeft?: VNodeChild;
  iconRight?: VNodeChild;
  selected?: boolean;
  shape?: ButtonShape;
  size?: ButtonSize;
  text?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onKeydown?: (event: KeyboardEvent) => void;
  variant?: ButtonVariant;
}
const props = withDefaults(defineProps<ButtonProps>(), {
  size: "s",
  variant: "filled",
  type: "button",
  selected: undefined,
});
const emit = defineEmits<{click: [event: MouseEvent]}>();
const el = ref<HTMLButtonElement>();
defineExpose({
  el,
  focus: (options?: FocusOptions) => el.value?.focus(options),
  blur: () => el.value?.blur(),
});
const toggle = computed(
  () => props.selected !== undefined && props.variant !== "text",
);
const config = computed(() => SIZES[props.size]);
const shapeClass = computed(
  () =>
    config.value[
      props.shape ?? (toggle.value && props.selected ? "square" : "round")
    ],
);
const color = computed(
  () =>
    toggle.value &&
    !props.disabled &&
    props.variant !== "text" &&
    TOGGLE_COLORS[props.variant][props.selected ? "on" : "off"],
);
useRipple();
</script>
<template>
  <button
    ref="el"
    :type="type"
    @keydown="onKeydown"
    :disabled="disabled"
    :aria-pressed="toggle ? selected : undefined"
    :class="cn('btn', variant, config.classes, shapeClass, color)"
    @click="!disabled && emit('click', $event)">
    <Icon
      v-if="$slots.iconLeft || iconLeft"
      :size="config.icon"
      :icon-left="iconLeft">
      <template v-if="$slots.iconLeft" #iconLeft
        ><slot name="iconLeft"
      /></template>
    </Icon>
    <slot>{{ text }}</slot>
    <Icon
      v-if="$slots.iconRight || iconRight"
      :size="config.icon"
      :icon-right="iconRight">
      <template v-if="$slots.iconRight" #iconRight
        ><slot name="iconRight"
      /></template>
    </Icon>
  </button>
</template>
