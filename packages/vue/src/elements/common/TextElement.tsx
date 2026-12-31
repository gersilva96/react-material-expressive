import {type VNodeChild} from "vue";
import {defineControl} from "../../composables/control";
import {cn} from "../../utils/helpers";
export interface TextElementProps {
  /** Wrapper element, used only when more than one slot is rendered. Default
   *  "div". With a single slot there is no wrapper — the text element is
   *  rendered directly (semantic HTML; see the docs). */
  as?: keyof HTMLElementTagNameMap;
  /** Supporting text (body-medium, on-surface-variant). */
  body?: VNodeChild;
  /** Element for the body slot. Default "p". */
  bodyAs?: keyof HTMLElementTagNameMap;
  bodyStyle?: string;
  class?: string;
  /** Overline label (label-medium, on-surface-variant). */
  label?: VNodeChild;
  /** Element for the label slot. Default "p". */
  labelAs?: keyof HTMLElementTagNameMap;
  labelStyle?: string;
  /** Main text (title-medium, on-surface). */
  title?: VNodeChild;
  /** Element for the title slot. Default "h2" — set per heading hierarchy
   *  (M3 a11y: heading level follows content, not visual style). */
  titleAs?: keyof HTMLElementTagNameMap;
  titleStyle?: string;
}

/**
 * Label / title / body text stack on the M3 type scale. Each slot renders only
 * when provided and its element is polymorphic (`labelAs`/`titleAs`/`bodyAs`,
 * defaulting to p/h2/p). With a single slot the element is rendered **directly**
 * — no wrapper `<div>` — so e.g. a lone title is a bare `<h2>` (`className`
 * applies to it). With two or more slots they are stacked in the `as` wrapper
 * (default "div").
 */
const TextElement = defineControl<TextElementProps>("TextElement", () => {
  return ({
    as: Wrapper = "div",
    body,
    bodyAs: Body = "p",
    bodyStyle,
    class: className,
    label,
    labelAs: Label = "p",
    labelStyle,
    title,
    titleAs: Title = "h2",
    titleStyle,
  }) => {
    // A single slot renders the text element directly (no wrapper), so `className`
    // lands on it; multiple slots get the flex-column wrapper.
    const bare = [label, title, body].filter(Boolean).length === 1;
    const labelNode = label ? (
      <Label
        class={cn(
          "text-label-medium text-on-surface-variant",
          labelStyle,
          bare && className,
        )}>
        {label}
      </Label>
    ) : null;
    const titleNode = title ? (
      <Title
        class={cn(
          "text-title-medium text-on-surface",
          titleStyle,
          bare && className,
        )}>
        {title}
      </Title>
    ) : null;
    const bodyNode = body ? (
      <Body
        class={cn(
          "text-body-medium text-on-surface-variant",
          bodyStyle,
          bare && className,
        )}>
        {body}
      </Body>
    ) : null;
    if (bare) return labelNode ?? titleNode ?? bodyNode;
    return (
      <Wrapper
        class={cn(
          "flex flex-col items-start justify-center text-on-surface",
          className,
        )}>
        {labelNode}
        {titleNode}
        {bodyNode}
      </Wrapper>
    );
  };
});
export {TextElement};
