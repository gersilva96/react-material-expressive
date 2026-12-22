import {
  KeyboardEvent,
  ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {createPortal} from "react-dom";
import {cn} from "../../utils/helpers";
import {useDismissable} from "../_useDismissable";
import {useFocusTrap} from "../_useFocusTrap";
import {useOutsideClose} from "../_useOutsideClose";
import {usePopoverPosition} from "../_usePopoverPosition";
import {useScrollLock} from "../_useScrollLock";
import {SearchContext} from "./_context";
import {SearchItem} from "./SearchItem";
import {SearchInput} from "./SearchInput";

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
  const {mounted, exiting} = useDismissable(open && !fullScreen, 150);
  const pos = usePopoverPosition(wrapper, results, mounted && !fullScreen, {
    gap: 2,
    matchWidth: true,
    fitHeight: true,
  });
  useOutsideClose(
    wrapper,
    () => setActive(false),
    active && !fullScreen,
    results,
  );
  const trap = useFocusTrap(view, fullScreen, "input");
  useScrollLock(fullScreen);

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
  const close = () => {
    input()?.focus({preventScroll: true});
    setActive(false);
  };
  const handleKey = (event: KeyboardEvent) => {
    if (event.key === "Escape" && active) {
      event.preventDefault();
      event.stopPropagation();
      close();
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
          ? "min-h-0 flex-1"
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
              top: pos.top,
              width: pos.width,
              minHeight: `min(${Math.min(240, pos.maxHeight ?? 240)}px,66dvh)`,
              maxHeight:
                pos.maxHeight === undefined
                  ? "66dvh"
                  : `min(${pos.maxHeight}px,66dvh)`,
            }
      }
      onClick={(event) => {
        if (
          (event.target as Element).closest("[data-search-item]") &&
          !event.defaultPrevented
        )
          close();
      }}>
      {result}
    </div>
  );
  return (
    <div
      ref={wrapper}
      role="search"
      className={cn(
        "relative h-14 w-full min-w-0 max-w-[720px] text-on-surface",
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
      <div
        ref={view}
        role={fullScreen ? "dialog" : undefined}
        aria-modal={fullScreen || undefined}
        aria-label={fullScreen ? l.search : undefined}
        tabIndex={fullScreen ? -1 : undefined}
        className={
          fullScreen
            ? "fixed inset-0 z-[var(--md-sys-z-modal)] flex flex-col bg-surface-container-low p-3"
            : undefined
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
              onClick={close}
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
              <>
                {/* Dim the page around the pill without lifting the field
                    above navigation or intercepting outside pointer events. */}
                {open && pos.anchorRect && (
                  <div
                    aria-hidden
                    className="pointer-events-none fixed z-[var(--md-sys-z-dropdown)] rounded-full opacity-[0.32]"
                    style={{
                      boxShadow: "0 0 0 150vmax var(--md-sys-color-scrim)",
                      top: pos.anchorRect.top,
                      left: pos.anchorRect.left,
                      width: pos.anchorRect.width,
                      height: pos.anchorRect.height,
                    }}
                  />
                )}
                {panel}
              </>,
              wrapper.current?.closest('[aria-modal="true"]') ?? document.body,
            )}
      </div>
    </div>
  );
}

Search.Item = SearchItem;
Search.Input = SearchInput;

export {Search};
