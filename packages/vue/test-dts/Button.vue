<script setup lang="ts">
import {Button, Icon, MaterialSymbol} from "vue-material-expressive";
import "vue-material-expressive/styles.css";
import {ref} from "vue";
const disabled = ref(false);
</script>
<template>
  <Button :disabled="disabled" @click="disabled = true">
    <template #iconLeft><MaterialSymbol name="check" /></template>
    Accept
  </Button>
  <Icon><MaterialSymbol name="home" /></Icon>
</template>
