import {type VNodeChild} from "vue";
import {defineControl, useAfterPatch} from "../../composables/control";
import Icon from "../../elements/common/Icon.vue";
import {cn} from "../../utils/helpers";
import {DialogContext} from "./_context";
export interface DialogHeaderProps {
  class?: string;
  /** Headline (headline-small). */
  headline?: VNodeChild;
  /** Hero icon (24px, centered, secondary color). */
  icon?: VNodeChild;
  /** Supporting text (body-medium). */
  text?: VNodeChild;
}
const DialogHeader = defineControl<DialogHeaderProps>("DialogHeader", () => {
  const context = DialogContext.read();
  const syncLabel = useAfterPatch();
  return ({class: className, headline, icon, text}) => {
    const centered = Boolean(icon);
    const {headlineId, setLabelled} = context.value;
    // Tell the dialog whether its headline names it (so it applies
    // aria-labelledby only when this <h2> is actually rendered).
    syncLabel(() => {
      setLabelled?.(Boolean(headline));
      return () => setLabelled?.(false);
    }, [headline, setLabelled]);
    return (
      <div
        class={cn(
          "flex flex-col gap-4",
          centered && "items-center text-center",
          className,
        )}>
        {icon ? (
          <span class="flex text-secondary">
            <Icon icon={icon} size={24} />
          </span>
        ) : null}
        {headline ? (
          <h2 class="text-headline-small text-on-surface" id={headlineId}>
            {headline}
          </h2>
        ) : null}
        {text ? (
          <p class="text-body-medium text-on-surface-variant">{text}</p>
        ) : null}
      </div>
    );
  };
});
export {DialogHeader};
