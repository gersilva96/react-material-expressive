import {ComponentProps} from "react";
import {cn} from "../../utils/helpers";
import {ListContext} from "./_context";
import {useRovingProps} from "../_roving";
import {ListItem} from "./ListItem";

export interface ListProps extends ComponentProps<"ul"> {
  /** Controlled selection. Provide an accessible list name and set selected on each item. */
  selection?: "single" | "multiple";
  /** Segmented surface tiles (default) or contiguous standard rows. */
  variant?: "standard" | "segmented";
}

function List({
  children,
  className,
  selection,
  variant = "segmented",
  onBlur,
  onFocus,
  onKeyDown,
  ref,
  ...props
}: ListProps) {
  const roving = useRovingProps<HTMLUListElement>({
    ref,
    onBlur,
    onFocus,
    onKeyDown,
  });
  return (
    <ListContext.Provider value={{variant, selection}}>
      <ul
        {...props}
        {...roving}
        role={selection ? "listbox" : props.role}
        aria-multiselectable={selection ? selection === "multiple" : undefined}
        className={cn(
          "flex w-full flex-col bg-transparent py-2",
          variant === "segmented" && "gap-0.5",
          className,
        )}>
        {children}
      </ul>
    </ListContext.Provider>
  );
}

List.Item = ListItem;

export {List};
