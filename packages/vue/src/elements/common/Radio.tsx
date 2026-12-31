import {nextTick, type VNodeChild} from "vue";
import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
export interface RadioProps extends Omit<
  ElementProps<"input">,
  "type" | "size" | "children"
> {
  /** Class for the wrapping <label>. */
  class?: string;
  label?: VNodeChild;
}

// Native activation also unchecks siblings before change is dispatched.
// After the parent renders, restore only the controlled members of this group.
const controlled = new WeakMap<HTMLInputElement, boolean>();
function restoreGroup(input: HTMLInputElement) {
  if (!input.name) return;
  const root = input.getRootNode() as Document | ShadowRoot;
  for (const peer of root.querySelectorAll<HTMLInputElement>(
    'input[type="radio"]',
  )) {
    if (
      peer.name === input.name &&
      peer.form === input.form &&
      controlled.get(peer)
    ) {
      peer.checked = true;
      break;
    }
  }
}

/**
 * M3 radio button: custom-rendered 20px ring + 10px dot with a 40px
 * circular state layer. The native input is the source of truth, so
 * uncontrolled groups (shared `name`) keep native semantics; pass
 * `checked` + `onChange` for controlled usage.
 */
const Radio = defineControl<RadioProps>(
  "Radio",
  () => {
    return ({class: className, disabled, label, onChange, ...inputProps}) => {
      // An explicit undefined checked property clears native defaultChecked.
      // Forward checked only when provided, as for the native checkbox.
      const {checked} = inputProps;
      return (
        <label
          class={cn(
            "inline-flex w-fit cursor-pointer items-center gap-1 select-none",
            disabled && "cursor-not-allowed",
            className,
          )}>
          <span class="relative inline-flex size-10 shrink-0 items-center justify-center">
            <input
              type="radio"
              ref={(element) => {
                if (!(element instanceof HTMLInputElement)) return;
                if (checked === undefined) controlled.delete(element);
                else controlled.set(element, checked);
              }}
              onChange={(event) => {
                const input = event.target as HTMLInputElement;
                onChange?.(event);
                if (checked !== undefined) nextTick(() => restoreGroup(input));
              }}
              class="peer absolute inset-0 z-1 size-full cursor-[inherit] appearance-none rounded-full outline-none"
              disabled={disabled}
              {...inputProps}
            />
            {/* state layer (40px) */}
            <span
              aria-hidden="true"
              class={cn(
                "peerLayer pointer-events-none absolute inset-0 rounded-full bg-on-surface opacity-0 peer-checked:bg-primary",
                !disabled &&
                  "peer-hover:opacity-8 peer-focus-visible:opacity-12 peer-active:opacity-12",
              )}
            />
            {/* 20px ring (color swaps in 50ms linear) */}
            <span
              aria-hidden="true"
              class={cn(
                "ease-md-linear pointer-events-none flex size-5 items-center justify-center rounded-full border-2 transition-colors duration-[50ms] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-secondary",
                !disabled &&
                  "border-on-surface-variant peer-checked:border-primary",
                disabled && "border-on-surface/38",
              )}
            />
            {/* 10px dot (grows 300ms emphasized-decelerate) */}
            <span
              aria-hidden="true"
              class={cn(
                "radioDot pointer-events-none absolute size-2.5 scale-0 rounded-full opacity-0 peer-checked:scale-100 peer-checked:opacity-100",
                !disabled && "bg-primary",
                disabled && "bg-on-surface/38",
              )}
            />
          </span>
          {label ? (
            <span
              class={cn(
                "text-body-medium text-on-surface",
                disabled && "text-on-surface/38",
              )}>
              {label}
            </span>
          ) : null}
        </label>
      );
    };
  },
  "checked",
);
export {Radio};
