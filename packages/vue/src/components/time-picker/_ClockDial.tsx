import {
  defineControl,
  type NativeRef,
  lengths,
} from "../../composables/control";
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
  ref: NativeRef<HTMLDivElement>;
  value: number;
}

/** Display values only. The parent converts 12-hour values back to TimeValue. */
export const ClockDial = defineControl<ClockDialProps>("ClockDial", () => {
  return ({
    field,
    hourCycle,
    label,
    onChange,
    onSelect,
    period,
    ref,
    value,
  }) => {
    const hours = field === "hour";
    const dial = clockDial(field, hourCycle);
    const handle = dial.position(value);
    const updateFromPointer = (event: PointerEvent) => {
      const bounds = (
        event.currentTarget as HTMLElement
      ).getBoundingClientRect();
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
          hours && hourCycle === 12
            ? `${value} ${period}`
            : formatTimePart(value)
        }
        class="relative mx-auto shrink-0 cursor-pointer touch-none rounded-full bg-surface-container-lowest outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-secondary"
        onKeydown={(event) => {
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
        onPointerdown={(event) => {
          if (event.button !== 0) return;
          (event.currentTarget as HTMLElement).focus();
          (event.currentTarget as HTMLElement).setPointerCapture(
            event.pointerId,
          );
          updateFromPointer(event);
        }}
        onPointermove={(event) => {
          if (
            (event.currentTarget as HTMLElement).hasPointerCapture(
              event.pointerId,
            )
          )
            updateFromPointer(event);
        }}
        onPointerup={(event) => {
          if (event.button === 0) onSelect();
        }}
        ref={ref}
        role="slider"
        style={lengths({
          height: DIAL,
          width: DIAL,
        })}
        tabindex={0}>
        <svg
          aria-hidden="true"
          class="pointer-events-none absolute inset-0"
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
            stroke-width={2}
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
              aria-hidden="true"
              class={cn(
                "pointer-events-none absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-body-large",
                n === value ? "text-on-primary" : "text-on-surface",
              )}
              key={n}
              style={lengths({
                left: p.x,
                top: p.y,
              })}>
              {hours && n !== 0 ? n : formatTimePart(n)}
            </span>
          );
        })}
      </div>
    );
  };
});
