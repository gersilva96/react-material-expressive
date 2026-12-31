import {defineConfig} from "vitest/config";
import vue from "@vitejs/plugin-vue";
import jsx from "@vitejs/plugin-vue-jsx";
export default defineConfig({
  plugins: [vue(), jsx()],
  test: {environment: "jsdom"},
});
