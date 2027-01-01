import {onMounted, shallowRef} from "vue";

// A server's Intl default can differ from the browser's. Start with the
// same locale for SSR and hydration, then use the user's locale for display
// and parsing. An explicit locale always takes precedence.
export function useDateLocale() {
  const fallback = shallowRef<string | undefined>("en-US");
  onMounted(() => {
    fallback.value = undefined;
  });
  return (locale?: string) => locale ?? fallback.value;
}
