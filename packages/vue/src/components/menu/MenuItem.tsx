import {type VNodeChild, useId} from "vue";
import {defineControl, type MouseEventHandler} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {useRipple} from "../../utils/_ripple";
import {Badge} from "../badge/Badge";
import {MenuContext} from "./_context";
export interface MenuItemProps {
  /** Trailing error badge; pass a string for the count/label. */
  badge?: boolean | string;
  children?: VNodeChild;
  class?: string;
  disabled?: boolean;
  /** Keep the menu open after activation (e.g. a multi-select toggle). */
  keepOpen?: boolean;
  label?: VNodeChild;
  /** Optional secondary line announced as a description. */
  supportingText?: VNodeChild;
  leftElement?: VNodeChild;
  onClick?: MouseEventHandler;
  /** Trailing meta — shortcut text (label-large) or a 20px icon. */
  rightElement?: VNodeChild;
  /** Selected: tertiary-container fill + corner-medium morph (M3E). */
  selected?: boolean;
}

/**
 * M3E vertical-menu item: 48 tall, inset state layer (44, corner
 * extra-small) with label-large, 20dp leading/trailing icons, 12dp
 * padding. First/last items round their outer corner toward the menu;
 * selected morphs the state layer to corner-medium with a tertiary fill.
 */
const MenuItem = defineControl<MenuItemProps>("MenuItem", () => {
  useRipple();
  const labelId = useId();
  const detailId = useId();
  const context = MenuContext.read();
  return ({
    badge,
    children,
    class: className,
    disabled,
    keepOpen,
    label,
    supportingText,
    leftElement,
    onClick,
    rightElement,
    selected,
  }) => {
    const {vibrant, closeAll} = context.value;
    const labelColor = selected
      ? vibrant
        ? "text-on-tertiary"
        : "text-on-tertiary-container"
      : vibrant
        ? "text-on-tertiary-container"
        : "text-on-surface";
    const iconColor = selected
      ? vibrant
        ? "text-on-tertiary"
        : "text-on-tertiary-container"
      : vibrant
        ? "text-on-tertiary-container"
        : "text-on-surface-variant";
    const handleClick = (event: MouseEvent) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
      if (!keepOpen) closeAll();
    };
    return (
      <button
        aria-disabled={disabled || undefined}
        aria-labelledby={labelId}
        aria-describedby={supportingText != null ? detailId : undefined}
        class={cn(
          // The button IS the inset state layer. First/last items round
          // their outer corner to corner-medium (12) — concentric with
          // the menu's corner-large (16) at the 4dp inset; selected
          // morphs every corner to corner-medium with a tertiary fill.
          "state-layer mx-1 my-0.5 flex min-h-11 shrink-0 items-center gap-2 px-3 text-left text-label-large first:rounded-t-medium last:rounded-b-medium aria-disabled:cursor-not-allowed aria-disabled:text-on-surface/38",
          selected
            ? cn(
                "rounded-medium",
                vibrant ? "bg-tertiary" : "bg-tertiary-container",
              )
            : "rounded-extra-small",
          labelColor,
          !disabled && "cursor-pointer",
          className,
        )}
        onClick={handleClick}
        aria-checked={selected}
        role={
          selected === undefined
            ? "menuitem"
            : keepOpen
              ? "menuitemcheckbox"
              : "menuitemradio"
        }
        tabindex={-1}
        type="button">
        {leftElement ? (
          <span
            aria-hidden="true"
            class={cn(
              "flex h-5 w-5 shrink-0 items-center justify-center leading-none",
              iconColor,
              disabled && "text-on-surface/38",
            )}>
            {leftElement}
          </span>
        ) : null}
        <span class="flex min-w-0 flex-1 flex-col [overflow-wrap:anywhere]">
          <span id={labelId} data-menu-label>
            {label ?? children}
          </span>
          {supportingText != null && (
            <span
              id={detailId}
              class={cn(
                "text-body-small",
                iconColor,
                disabled && "text-on-surface/38",
              )}>
              {supportingText}
            </span>
          )}
        </span>
        {badge || rightElement ? (
          <span
            class={cn(
              "flex shrink-0 items-center gap-2 text-label-large",
              iconColor,
              disabled && "text-on-surface/38",
            )}>
            {badge ? (
              <Badge text={typeof badge === "string" ? badge : ""} />
            ) : null}
            {rightElement}
          </span>
        ) : null}
      </button>
    );
  };
});
export {MenuItem};
