import {shallowRef} from "vue";
import {
  defineControl,
  type ElementProps,
  useAfterPatch,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
import {TableBody} from "./TableBody";
import {TableCell} from "./TableCell";
import {TableHead} from "./TableHead";
import {TableHeaderCell} from "./TableHeaderCell";
import {TableRow} from "./TableRow";
import {TableTextContainer} from "./TextContainer";
export interface TableLabels {
  /** Accessible name for the scrollable area around the table. */
  scrollArea?: string;
}
const TABLE_LABELS: Required<TableLabels> = {
  scrollArea: "Scrollable table",
};
export interface TableProps extends ElementProps<"table"> {
  labels?: TableLabels;
  /** Class for the scrollable wrapper. */
  wrapperClassName?: string;
}

/**
 * Data table (horizontal-scroll wrapper included). Compose with
 * Table.Head / Table.Body / Table.Row / Table.Cell / Table.HeaderCell /
 * Table.TextContainer. Data always comes from the consumer.
 */
const TableRoot = defineControl<TableProps>("Table", () => {
  const wrapper = shallowRef<HTMLDivElement | null>(null);
  const overflowing = shallowRef(false);
  const measure = () => {
    const area = wrapper.value;
    if (!area) return;
    overflowing.value =
      area.scrollWidth > area.clientWidth ||
      area.scrollHeight > area.clientHeight;
  };
  const measureAfterUpdate = useAfterPatch();
  const watchTableSize = useAfterPatch();
  return ({children, class: className, labels, wrapperClassName, ...props}) => {
    const scrollable = overflowing.value;
    // Without an observer, data can change between window resize events.
    measureAfterUpdate(() => {
      if (typeof ResizeObserver === "undefined") measure();
    });
    watchTableSize(() => {
      const area = wrapper.value;
      if (!area) return;
      if (typeof ResizeObserver === "undefined") {
        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
      }

      // New rows or wider cells can resize the table without resizing its wrapper.
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(area);
      if (area.firstElementChild) observer.observe(area.firstElementChild);
      return () => observer.disconnect();
    }, [measure]);
    return (
      <div
        ref={wrapper}
        role={scrollable ? "group" : undefined}
        aria-label={
          scrollable
            ? (labels?.scrollArea ?? TABLE_LABELS.scrollArea)
            : undefined
        }
        tabindex={scrollable ? 0 : undefined}
        class={cn(
          "w-full overflow-auto focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-secondary",
          wrapperClassName,
        )}>
        <table
          class={cn(
            "w-full table-auto text-body-small text-on-surface",
            className,
          )}
          {...props}>
          {children}
        </table>
      </div>
    );
  };
});
const Table: typeof TableRoot & {
  Body: typeof TableBody;
  Cell: typeof TableCell;
  Head: typeof TableHead;
  HeaderCell: typeof TableHeaderCell;
  Row: typeof TableRow;
  TextContainer: typeof TableTextContainer;
} = Object.assign(TableRoot, {
  Body: TableBody,
  Cell: TableCell,
  Head: TableHead,
  HeaderCell: TableHeaderCell,
  Row: TableRow,
  TextContainer: TableTextContainer,
});

export {Table};
