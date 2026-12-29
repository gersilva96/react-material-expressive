import {PointerEvent, Ref} from "react";
import {cn} from "../../utils/helpers";

import {
  CENTER,
  DIAL,
  clockDial,
  formatTimePart,
} from "@material-expressive/core/time";

interface ClockDialProps {
  field: "hour" | "minute";
  hourCycle: 12 | 24;
  label: string;
  onChange: (next: number) => void;
  onSelect: () => void;
  period: string;
  ref: Ref<HTMLDivElement>;
  value: number;
}

/** Display values only. The parent converts 12-hour values back to TimeValue. */
export function ClockDial({
  field,
  hourCycle,
  label,
  onChange,
  onSelect,
  period,
  ref,
  value,
}: ClockDialProps) {
  const hours = field === "hour";
  const dial = clockDial(field, hourCycle);
  const handle = dial.position(value);

  const updateFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    onChange(
      dial.at(
        ((event.clientX - bounds.left) * DIAL) / bounds.width,
        ((event.clientY - bounds.top) * DIAL) / bounds.height,
      ),
    );
  };

  return (
    <div
      aria-label={label}
      aria-valuemax={dial.max}
      aria-valuemin={dial.min}
      aria-valuenow={value}
      aria-valuetext={
        hours && hourCycle === 12 ? `${value} ${period}` : formatTimePart(value)
      }
      className="relative mx-auto shrink-0 cursor-pointer touch-none rounded-full bg-surface-container-lowest outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-secondary"
      onKeyDown={(event) => {
        const step =
          event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1;
        if (
          ["ArrowDown", "ArrowRight", "ArrowLeft", "ArrowUp"].includes(
            event.key,
          )
        ) {
          onChange(dial.step(value, step));
        } else if (event.key === "Enter" || event.key === " ") {
          onSelect();
        } else return;
        event.preventDefault();
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.focus();
        event.currentTarget.setPointerCapture(event.pointerId);
        updateFromPointer(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          updateFromPointer(event);
      }}
      onPointerUp={(event) => {
        if (event.button === 0) onSelect();
      }}
      ref={ref}
      role="slider"
      style={{height: DIAL, width: DIAL}}
      tabIndex={0}>
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0"
        height={DIAL}
        viewBox={`0 0 ${DIAL} ${DIAL}`}
        width={DIAL}>
        <circle
          cx={CENTER}
          cy={CENTER}
          fill="var(--md-sys-color-primary)"
          r={4}
        />
        <line
          stroke="var(--md-sys-color-primary)"
          strokeWidth={2}
          x1={CENTER}
          x2={handle.x}
          y1={CENTER}
          y2={handle.y}
        />
        <circle
          cx={handle.x}
          cy={handle.y}
          fill="var(--md-sys-color-primary)"
          r={24}
        />
      </svg>
      {dial.marks.map((n) => {
        const p = dial.position(n);
        return (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-body-large",
              n === value ? "text-on-primary" : "text-on-surface",
            )}
            key={n}
            style={{left: p.x, top: p.y}}>
            {hours && n !== 0 ? n : formatTimePart(n)}
          </span>
        );
      })}
    </div>
  );
}
