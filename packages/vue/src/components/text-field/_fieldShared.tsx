import {shallowRef, type VNodeChild} from "vue";
import {
  defineControl,
  useAfterPatch,
  useDraft,
} from "../../composables/control";
// Internal helpers shared by the text field and select components. Not
// exported from the public barrel.

import {cn} from "../../utils/helpers";
export interface FloatingLabelProps {
  children?: VNodeChild;
  /** Color classes (labelColor). */
  class?: string;
  floating: boolean;
  /** Position/type classes of the floated label. */
  floatingClassName: string;
  htmlFor?: string;
  /** Position/type classes of the resting label. */
  restingClassName: string;
}

/**
 * Field label that floats like @material/web's: two label elements (one
 * per state, fixed classes) with only one visible, and a transform-only
 * WAAPI tween between their measured rects (150ms emphasized) on the
 * floating copy. Interpolating font-size instead re-rasterizes the text
 * every frame and the baseline wobbles — the label looks like it dips
 * before floating. The scale uses the width ratio (mw field.ts) so
 * letter-spacing doesn't skew it.
 */
export const FloatingLabel = defineControl<FloatingLabelProps>(
  "FloatingLabel",
  () => {
    const floatingRef = shallowRef<HTMLSpanElement | null>(null);
    const restingRef = shallowRef<HTMLSpanElement | null>(null);
    const animationRef = shallowRef<Animation | null>(null);
    const prevFloating = shallowRef<boolean>();
    const readAnimating = useDraft<boolean>();
    const animateLabel = useAfterPatch();
    const cancelAnimation = useAfterPatch();
    return ({
      children,
      class: className,
      floating,
      floatingClassName,
      htmlFor,
      restingClassName,
    }) => {
      prevFloating.value ??= floating;
      const [animating, setAnimating] = readAnimating(false);
      animateLabel(() => {
        if (prevFloating.value === floating) return;
        prevFloating.value = floating;
        // Compare only the glyph runs, excluding label padding.
        const floatingEl = floatingRef.value;
        const restingEl = restingRef.value;
        if (
          !floatingEl?.animate ||
          !restingEl ||
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const f = floatingEl.getBoundingClientRect();
        const r = restingEl.getBoundingClientRect();
        if (!f.width || !r.width) return;
        const scale = r.width / f.width;
        const xDelta = r.x - f.x;
        // The line-heights differ; adjust by half of the scaled height
        // delta so the tween lands exactly on the resting baseline (mw).
        const yDelta =
          r.y - f.y + Math.round((r.height - f.height * scale) / 2);
        const rest = `translateX(${xDelta}px) translateY(${yDelta}px) scale(${scale})`;
        const float = `translateX(0) translateY(0) scale(1)`;
        animationRef.value?.cancel();
        setAnimating(true);
        // fill:forwards holds the final transform after the tween ends —
        // without it the floating copy reverts to its natural position
        // for the frame(s) between the animation finishing and Vue
        // committing the visibility swap (a flash back to the floated
        // spot, visible when the swap render is delayed e.g. by the
        // select menu unmounting). The fill is released right after the
        // swap commits (effect below).
        const animation = floatingEl.animate(
          {
            transform: floating ? [rest, float] : [float, rest],
          },
          {
            duration: 150,
            easing: "cubic-bezier(0.2, 0, 0, 1)",
            fill: "forwards",
          },
        );
        animationRef.value = animation;
        // Guarded: cancelling the PREVIOUS animation (just above) fires
        // its stale cancel listener async — without the check it cleared
        // `animating` right after the new tween started and the reverse
        // animation snapped invisibly.
        const done = () => {
          if (animationRef.value === animation) setAnimating(false);
        };
        animation.addEventListener("finish", done);
        animation.addEventListener("cancel", done);
      }, [floating]);
      cancelAnimation(() => {
        // Once the visibility swap is committed (the animated copy is
        // hidden), release the filled transform before the next paint.
        if (animating || !animationRef.value) return;
        animationRef.value.cancel();
        animationRef.value = null;
      }, [animating]);

      // The floating copy is the one shown while animating (mw swaps the
      // visible label only when the tween finishes).
      const showFloating = floating || animating;
      return (
        <>
          <label
            aria-hidden="true"
            class={cn(
              "pointer-events-none absolute",
              floatingClassName,
              className,
              !showFloating && "opacity-0",
            )}>
            <span class="inline-block origin-top-left" ref={floatingRef}>
              {children}
            </span>
          </label>
          <label
            class={cn(
              "pointer-events-none absolute",
              restingClassName,
              className,
              showFloating && "opacity-0",
            )}
            for={htmlFor}>
            <span class="inline-block" ref={restingRef}>
              {children}
            </span>
          </label>
        </>
      );
    };
  },
);

/**
 * Floating-label state driven by focus + value (NOT by
 * peer-placeholder-shown), so the label always lands in the same place.
 */
export function useFieldState() {
  const readFocused = useDraft<boolean>();
  const readInternalHasValue = useDraft<boolean>();
  return (value: unknown, defaultValue: unknown, disabled?: boolean) => {
    const [focused, setFocusedState] = readFocused(false);
    const [internalHasValue, setInternalHasValue] = readInternalHasValue(
      defaultValue !== undefined &&
        defaultValue !== null &&
        String(defaultValue).length > 0,
    );
    const hasValue =
      value !== undefined && value !== null
        ? String(value).length > 0
        : internalHasValue;
    return {
      focused: focused && !disabled,
      hasValue,
      setFocused: setFocusedState,
      setInternalHasValue,
    };
  };
}

// md.comp.text-fields.error.state-layer.color uses on-error. It keeps
// hover from reducing label contrast against the error container.
export const FieldHover = defineControl<{
  error?: boolean;
}>("FieldHover", () => {
  return ({error}) => {
    return (
      <span
        aria-hidden="true"
        class={cn(
          "ease-md-linear pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-[15ms] group-hover:opacity-8",
          error ? "bg-on-error" : "bg-on-surface",
        )}
      />
    );
  };
});
export function labelColor(opts: {
  disabled?: boolean;
  error?: boolean;
}): string {
  if (opts.disabled) return "text-on-surface/38";
  if (opts.error) return "text-error";
  return "text-on-surface-variant";
}
export interface SupportingTextProps {
  error?: boolean;
  errorText?: VNodeChild;
  /** Id so the field can point its aria-describedby here. */
  id?: string;
  supportingText?: VNodeChild;
}
export const SupportingText = defineControl<SupportingTextProps>(
  "SupportingText",
  () => {
    return ({error, errorText, id, supportingText}) => {
      const isError = !!(error && errorText);
      const text = isError ? errorText : supportingText;
      if (!text) return null;
      return (
        <p
          // The error message is announced when it appears; plain
          // supporting text stays silent to avoid spurious announcements.
          role={isError ? "alert" : undefined}
          id={id}
          class={cn(
            "px-4 pt-0.5 text-label-small",
            error ? "text-error" : "text-on-surface-variant",
          )}>
          {text}
        </p>
      );
    };
  },
);
export const FieldIcon = defineControl<{
  children?: VNodeChild;
  class?: string;
}>("FieldIcon", () => {
  return ({children, class: className}) => {
    return (
      <span
        class={cn(
          "pointer-events-auto absolute flex h-6 w-6 items-center justify-center leading-none text-on-surface-variant",
          className,
        )}>
        {children}
      </span>
    );
  };
});

// Both M3E surfaces use a label inside the container. Keep the shape,
// stroke and interaction states identical across text fields and pickers.
export function fieldSurface(
  outlined: boolean,
  focused: boolean,
  error?: boolean,
  disabled?: boolean,
) {
  return cn(
    "group relative flex w-full min-w-0 overflow-hidden rounded-medium transition-colors",
    outlined
      ? "bg-transparent ring-1 ring-inset ring-outline-variant"
      : "bg-surface-container",
    disabled
      ? outlined
        ? "ring-on-surface/10"
        : "bg-on-surface/10"
      : error
        ? "bg-error-container caret-error ring-inset ring-error"
        : "caret-primary",
    !disabled &&
      (focused
        ? cn("ring-3 ring-inset", !error && "ring-primary")
        : error && "ring-1"),
  );
}
