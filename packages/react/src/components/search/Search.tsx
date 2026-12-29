import {
  KeyboardEvent,
  ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {createPortal} from "react-dom";
import {useIsomorphicLayoutEffect} from "../../utils/_useIsomorphicLayoutEffect";
import {cn} from "../../utils/helpers";
import {useDismissable} from "../_useDismissable";
import {useFocusTrap} from "../_useFocusTrap";
import {useOutsideClose} from "../_useOutsideClose";
import {usePopoverPosition} from "../_usePopoverPosition";
import {useScrollLock} from "../_useScrollLock";
import {SearchContext} from "./_context";
import {SearchItem} from "./SearchItem";
import {SearchInput} from "./SearchInput";

// The M3 docked height bounds apply to the complete view, including
// the 56dp field and the space between the field and its results.
const RESULT_GAP = 2;
const HEADER_HEIGHT = 56 + RESULT_GAP;
const MIN_RESULTS_HEIGHT = 240 - HEADER_HEIGHT;
const MAX_RESULTS_HEIGHT = `calc(100dvh * 2 / 3 - ${HEADER_HEIGHT}px)`;

function revealField(field: HTMLDivElement) {
  const {top, bottom, left, width} = field.getBoundingClientRect();
  if (!width) return;
  // Native focus scrolling sees overflow clips, but can miss content
  // behind a sticky header or bottom navigation in a nested scroller.
  const doc = field.ownerDocument;
  const hidden = [top + 1, bottom - 1].some((y) => {
    const hit = doc.elementFromPoint?.(left + width / 2, y);
    return hit && !field.contains(hit);
  });
  if (hidden)
    field.scrollIntoView({
      block: "center",
      inline: "nearest",
      behavior: "instant",
    });
}

export interface SearchLabels {
  back?: string;
  search?: string;
  results?: string;
}
const SEARCH_LABELS: Required<SearchLabels> = {
  back: "Back",
  search: "Search",
  results: "Search results",
};

export interface SearchProps {
  children: ReactNode;
  className?: string;
  labels?: SearchLabels;
  /** Auto uses full-screen results below 600px and docked results otherwise. */
  layout?: "auto" | "docked" | "full-screen";
  result?: ReactNode;
  resultClassName?: string;
}

function Search({
  children,
  className,
  labels,
  layout = "auto",
  result,
  resultClassName,
}: SearchProps) {
  const l = {...SEARCH_LABELS, ...labels};
  const [active, setActive] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const id = useId();
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    if (layout !== "auto" || !window.matchMedia) return;
    const media = window.matchMedia("(width < 600px)");
    const sync = () => setCompact(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [layout]);
  const fullScreen =
    active &&
    (layout === "full-screen" ||
      (layout === "auto" && compact && result !== undefined));
  const open = active && Boolean(result);
  // Check occlusion before the portal mounts and the active surface rises.
  useIsomorphicLayoutEffect(() => {
    if (active && !fullScreen && wrapper.current) revealField(wrapper.current);
  }, [active, fullScreen]);

  const {mounted, exiting} = useDismissable(open && !fullScreen, 150);
  const docked = mounted && !fullScreen;
  // Native anchor positioning follows compositor scrolling, including
  // scrolling inside cards. Keep measured coordinates as the fallback.
  const anchorName =
    docked &&
    typeof CSS !== "undefined" &&
    CSS.supports?.("position-anchor", "--field") &&
    CSS.supports("top", "anchor(bottom)")
      ? `--search-${id.replace(/[^a-zA-Z0-9_-]/g, "_")}`
      : undefined;
  const pos = usePopoverPosition(wrapper, results, docked, {
    gap: RESULT_GAP,
    matchWidth: true,
    fitHeight: true,
  });
  useOutsideClose(
    wrapper,
    () => setActive(false),
    active && !fullScreen,
    results,
  );
  const returnTarget = useRef<HTMLElement | null>(null);
  const trap = useFocusTrap(view, fullScreen, "input", undefined, returnTarget);
  useScrollLock(fullScreen);

  useIsomorphicLayoutEffect(() => {
    const node = content.current;
    if (!fullScreen || !node) return;
    returnTarget.current = null;
    const viewport = window.visualViewport;
    if (!viewport) return;

    // The keyboard can resize or pan the visual viewport independently
    // of the layout viewport. Fit only the content so the fixed dialog
    // always covers the underlying page, even between resize events.
    const reset = () => {
      node.style.removeProperty("top");
      node.style.removeProperty("height");
    };
    const fit = () => {
      if (viewport.scale > 1) return reset();
      node.style.top = viewport.offsetTop + "px";
      node.style.height = viewport.height + "px";
    };
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
      reset();
    };
  }, [fullScreen]);

  useEffect(() => {
    if (
      !open ||
      fullScreen ||
      !wrapper.current ||
      typeof IntersectionObserver === "undefined"
    )
      return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setActive(false);
    });
    observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, [open, fullScreen]);

  const input = () => wrapper.current?.querySelector("input");
  const close = (reason: "back" | "result" | "escape") => {
    // Back and selection end editing. Let the trap restore focus once
    // instead of briefly waking the on-screen keyboard on dismissal.
    if (fullScreen && reason !== "escape")
      returnTarget.current = wrapper.current;
    else input()?.focus({preventScroll: true});
    setActive(false);
  };
  const handleKey = (event: KeyboardEvent) => {
    if (event.key === "Escape" && active) {
      event.preventDefault();
      event.stopPropagation();
      close("escape");
      return;
    }
    if (fullScreen) trap(event);
    if (!open || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
    const items = Array.from(
      results.current?.querySelectorAll<HTMLElement>(
        "[data-search-item]:not(:disabled)",
      ) ?? [],
    );
    if (!items.length) return;
    const index = items.indexOf(event.target as HTMLElement);
    if (index < 0 && event.target !== input()) return;
    event.preventDefault();
    const next =
      event.key === "ArrowDown"
        ? index + 1
        : index < 0
          ? items.length - 1
          : index - 1;
    (items[next] ?? input())?.focus();
  };

  // Keep the actual input mounted when switching layouts. Only the results
  // escape clipped cards. A closed search never creates a raised layer.
  const panel = (
    <div
      ref={results}
      id={id}
      role="group"
      aria-label={l.results}
      aria-hidden={!open || undefined}
      inert={!open}
      className={cn(
        "flex flex-col overflow-y-auto py-2",
        fullScreen
          ? "min-h-0 min-w-0 flex-1 overflow-x-hidden overscroll-contain"
          : "fixed z-[var(--md-sys-z-dropdown)] rounded-medium bg-surface-container-high shadow-mm-3 [--menu-clip-bleed:-24px]",
        !fullScreen &&
          (exiting
            ? "pointer-events-none animate-menu-out"
            : pos.flippedVertically
              ? "animate-menu-in-up"
              : "animate-menu-in"),
        resultClassName,
      )}
      style={
        fullScreen
          ? undefined
          : {
              left: pos.left,
              positionAnchor: anchorName,
              top: !anchorName
                ? pos.top
                : pos.flippedVertically
                  ? undefined
                  : `calc(anchor(bottom) + ${RESULT_GAP}px)`,
              bottom:
                anchorName && pos.flippedVertically
                  ? `calc(anchor(top) + ${RESULT_GAP}px)`
                  : undefined,
              width: pos.width,
              minHeight: `min(${Math.min(MIN_RESULTS_HEIGHT, pos.maxHeight ?? MIN_RESULTS_HEIGHT)}px, ${MAX_RESULTS_HEIGHT})`,
              maxHeight:
                pos.maxHeight === undefined
                  ? MAX_RESULTS_HEIGHT
                  : `min(${pos.maxHeight}px, ${MAX_RESULTS_HEIGHT})`,
            }
      }
      onClick={(event) => {
        if (
          (event.target as Element).closest("[data-search-item]") &&
          !event.defaultPrevented
        )
          close("result");
      }}>
      {result}
    </div>
  );
  return (
    <div
      ref={wrapper}
      role="search"
      aria-label={l.search}
      tabIndex={-1}
      style={anchorName ? {anchorName} : undefined}
      className={cn(
        "relative h-14 w-full min-w-0 max-w-[720px] rounded-[28px] text-on-surface focus-visible:outline-3 focus-visible:outline-secondary",
        className,
      )}
      onKeyDown={handleKey}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (
          !fullScreen &&
          next &&
          !wrapper.current?.contains(next) &&
          !results.current?.contains(next)
        )
          setActive(false);
      }}>
      {/* The field paints above an unbroken scrim. A moving cutout in
          the scrim would lag behind the field during native scrolling. */}
      {docked && open && (
        <div
          aria-hidden
          data-search-scrim=""
          className="pointer-events-none fixed inset-0 z-[var(--md-sys-z-dropdown)] bg-scrim/32"
        />
      )}
      <div
        ref={view}
        role={fullScreen ? "dialog" : undefined}
        aria-modal={fullScreen || undefined}
        aria-label={fullScreen ? l.search : undefined}
        tabIndex={fullScreen ? -1 : undefined}
        className={
          fullScreen
            ? "fixed inset-0 z-[var(--md-sys-z-modal)] overflow-clip bg-surface-container-low"
            : open && mounted
              ? "relative z-[var(--md-sys-z-dropdown)]"
              : undefined
        }>
        <div
          ref={content}
          className={
            fullScreen
              ? "absolute inset-x-0 top-0 flex h-full flex-col overflow-hidden p-3"
              : "contents"
          }>
          <div
            className="flex h-14 w-full shrink-0 items-center rounded-[28px] bg-surface-container-high focus-within:outline-2 focus-within:outline-primary"
            onFocus={(event) => {
              if (event.target instanceof HTMLInputElement) setActive(true);
            }}
            onInput={() => setActive(true)}
            onClick={(event) => {
              if ((event.target as Element).closest("button,a")) return;
              const field = input();
              if (field?.disabled) return;
              field?.focus();
              setActive(true);
            }}>
            {fullScreen && (
              <button
                type="button"
                aria-label={l.back}
                onClick={() => close("back")}
                className="state-layer ml-1 flex size-12 shrink-0 items-center justify-center rounded-full text-on-surface-variant">
                <svg
                  aria-hidden
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2">
                  <path d="M20 12H4m8-8-8 8 8 8" />
                </svg>
              </button>
            )}
            <SearchContext.Provider
              value={{resultsId: open ? id : undefined, fullScreen}}>
              {children}
            </SearchContext.Provider>
          </div>
          <span className="sr-only" role="status" aria-live="polite">
            {open ? l.results : ""}
          </span>
          {fullScreen
            ? open && panel
            : mounted &&
              createPortal(
                panel,
                wrapper.current?.closest('[aria-modal="true"]') ??
                  document.body,
              )}
        </div>
      </div>
    </div>
  );
}

Search.Item = SearchItem;
Search.Input = SearchInput;

export {Search};
