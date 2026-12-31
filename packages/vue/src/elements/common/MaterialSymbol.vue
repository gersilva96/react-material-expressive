<script setup lang="ts">
export interface MaterialSymbolProps {
  name: string;
  fill?: boolean;
  grade?: number;
  opticalSize?: number;
  size?: number;
  weight?: number;
  variant?: "rounded" | "outlined" | "sharp";
}
withDefaults(defineProps<MaterialSymbolProps>(), {
  fill: false,
  grade: 0,
  size: 24,
  weight: 400,
  variant: "rounded",
});
const variants = {
  rounded: "material-symbols-rounded",
  outlined: "material-symbols-outlined",
  sharp: "material-symbols-sharp",
};
</script>
<template>
  <span
    aria-hidden="true"
    :class="[variants[variant], 'inline-block leading-none select-none']"
    :style="{
      fontSize: size + 'px',
      fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' ${weight}, 'GRAD' ${grade}, 'opsz' ${opticalSize ?? size}`,
    }"
    >{{ name }}</span
  >
</template>
