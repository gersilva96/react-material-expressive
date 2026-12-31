import {type VNodeChild} from "vue";
import {defineControl} from "../composables/control";
import {cn} from "../utils/helpers";
export interface SectionProps {
  children?: VNodeChild;
  class?: string;
}

/** Responsive content section: column on small screens, row on large. */
const Section = defineControl<SectionProps>("Section", () => {
  return ({children, class: className}) => {
    return (
      <section
        class={cn(
          "flex h-fit w-full flex-col items-center gap-6 px-3 lg:flex-row",
          className,
        )}>
        {children}
      </section>
    );
  };
});
export {Section};
