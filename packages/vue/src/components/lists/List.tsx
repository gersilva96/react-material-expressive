import {defineControl, type ElementProps} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {ListContext} from "./_context";
import {useRovingProps} from "../_roving";
import {ListItem} from "./ListItem";
export interface ListProps extends ElementProps<"ul"> {
  /** Controlled selection. Provide an accessible list name and set selected on each item. */
  selection?: "single" | "multiple";
  /** Segmented surface tiles (default) or contiguous standard rows. */
  variant?: "standard" | "segmented";
}
const ListRoot = defineControl<ListProps>("List", () => {
  const readRovingProps = useRovingProps<HTMLUListElement>();
  return ({
    children,
    class: className,
    selection,
    variant = "segmented",
    onBlur,
    onFocus,
    onKeydown,
    ref,
    ...props
  }) => {
    const roving = readRovingProps({
      ref,
      onBlur,
      onFocus,
      onKeydown,
    });
    return (
      <ListContext.Provider
        value={{
          variant,
          selection,
        }}>
        <ul
          {...props}
          {...roving}
          role={selection ? "listbox" : props.role}
          aria-multiselectable={
            selection ? selection === "multiple" : undefined
          }
          class={cn(
            "flex w-full flex-col bg-transparent py-2",
            variant === "segmented" && "gap-0.5",
            className,
          )}>
          {children}
        </ul>
      </ListContext.Provider>
    );
  };
});
const List: typeof ListRoot & {Item: typeof ListItem} = Object.assign(
  ListRoot,
  {Item: ListItem},
);
export {List};
