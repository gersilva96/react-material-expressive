import {PointerEvent, Ref} from "react";
import {cn} from "../../utils/helpers";

const DIAL = 256;
const CENTER = DIAL / 2;
const RADIUS = 101;
const INNER_RADIUS = 60;

function point(angle: number, inner: boolean) {
  const rad = ((angle - 90) * Math.PI) / 180;
  const radius = inner ? INNER_RADIUS : RADIUS;
  return {
    x: CENTER + radius * Math.cos(rad),
    y: CENTER + radius * Math.sin(rad),
  };
}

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
  const twoRings = hours && hourCycle === 24;
  const min = hours && !twoRings ? 1 : 0;
  const count = hours ? hourCycle : 60;
  const angle = (n: number) => (hours ? (n % 12) * 30 : n * 6);
  const position = (n: number) => point(angle(n), twoRings && n >= 12);
  const handle = position(value);

  const updateFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = ((event.clientX - bounds.left) * DIAL) / bounds.width - CENTER;
    const y = ((event.clientY - bounds.top) * DIAL) / bounds.height - CENTER;
    const degrees = ((Math.atan2(y, x) * 180) / Math.PI + 450) % 360;
    if (!hours) {
      onChange(Math.round(degrees / 6) % 60);
      return;
    }
    const hour = Math.round(degrees / 30) % 12;
    const inner = Math.hypot(x, y) < (INNER_RADIUS + RADIUS) / 2;
    onChange(twoRings ? hour + (inner ? 12 : 0) : hour || 12);
  };

  return (
    <div
      aria-label={label}
      aria-valuemax={min + count - 1}
      aria-valuemin={min}
      aria-valuenow={value}
      aria-valuetext={
        hours && !twoRings
          ? `${value} ${period}`
          : String(value).padStart(2, "0")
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
          onChange(min + ((value - min + step + count) % count));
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
      {Array.from({length: twoRings ? 24 : 12}, (_, i) => {
        const n = hours ? min + i : i * 5;
        const p = position(n);
        return (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-body-large",
              n === value ? "text-on-primary" : "text-on-surface",
            )}
            key={n}
            style={{left: p.x, top: p.y}}>
            {hours && n !== 0 ? n : String(n).padStart(2, "0")}
          </span>
        );
      })}
    </div>
  );
}
