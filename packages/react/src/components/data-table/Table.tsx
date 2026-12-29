import {ComponentProps, useCallback, useRef, useState} from "react";
import {useIsomorphicLayoutEffect} from "../../utils/_useIsomorphicLayoutEffect";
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

export interface TableProps extends ComponentProps<"table"> {
  labels?: TableLabels;
  /** Class for the scrollable wrapper. */
  wrapperClassName?: string;
}

/**
 * Data table (horizontal-scroll wrapper included). Compose with
 * Table.Head / Table.Body / Table.Row / Table.Cell / Table.HeaderCell /
 * Table.TextContainer. Data always comes from the consumer.
 */
function Table({
  children,
  className,
  labels,
  wrapperClassName,
  ...props
}: TableProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);

  const measure = useCallback(() => {
    const area = wrapper.current;
    if (!area) return;
    setScrollable(
      area.scrollWidth > area.clientWidth ||
        area.scrollHeight > area.clientHeight,
    );
  }, []);

  // Without an observer, data can change between window resize events.
  useIsomorphicLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") measure();
  });

  useIsomorphicLayoutEffect(() => {
    const area = wrapper.current;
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
        scrollable ? (labels?.scrollArea ?? TABLE_LABELS.scrollArea) : undefined
      }
      tabIndex={scrollable ? 0 : undefined}
      className={cn(
        "w-full overflow-auto focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-secondary",
        wrapperClassName,
      )}>
      <table
        className={cn(
          "w-full table-auto text-body-small text-on-surface",
          className,
        )}
        {...props}>
        {children}
      </table>
    </div>
  );
}

Table.Body = TableBody;
Table.Cell = TableCell;
Table.Head = TableHead;
Table.HeaderCell = TableHeaderCell;
Table.Row = TableRow;
Table.TextContainer = TableTextContainer;

export {Table};
