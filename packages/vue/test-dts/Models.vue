<script setup lang="ts">
import {ref} from "vue";
import {
  Card,
  Menu,
  Dialog,
  Switch,
  TabsPrimary,
  Slider,
  SliderDual,
  ComboboxFilled,
  DatePicker,
  Search,
} from "vue-material-expressive";
const consent = ref(false);
const selected = ref("a");
const volume = ref(0);
const range = ref({min: 20, max: 60});
const query = ref("");
const open = ref(false);
const day = ref<Date | null>(null);
</script>
<template>
  <Card><Card.Header>Settings</Card.Header><Card.Body>Audio</Card.Body></Card>
  <Menu><Menu.Item label="Save" /></Menu>
  <Dialog v-model:open="open" label="Save"
    ><Dialog.Body>Changes</Dialog.Body></Dialog
  >
  <Switch v-model:checked="consent" label="Updates" />
  <TabsPrimary
    v-model:selected="selected"
    :tabs="[{id: 'a', header: 'Home'}]" />
  <Slider v-model="volume" />
  <SliderDual v-model="range" />
  <ComboboxFilled v-model="query" :options="[{label: 'Apple', value: 'a'}]" />
  <DatePicker.Docked v-model="day" />
  <Search><Search.Input v-model="query" /></Search>
</template>
