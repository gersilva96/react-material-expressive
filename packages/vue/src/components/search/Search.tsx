import {shallowRef, type VNodeChild, useId} from "vue";
import {
  defineControl,
  overlay,
  useAfterPatch,
  useDraft,
  lengths,
} from "../../composables/control";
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
  children?: VNodeChild;
  class?: string;
  labels?: SearchLabels;
  /** Auto uses full-screen results below 600px and docked results otherwise. */
  layout?: "auto" | "docked" | "full-screen";
  result?: VNodeChild;
  resultClassName?: string;
}
const SearchRoot = defineControl<SearchProps>("Search", () => {
  const readActive = useDraft<boolean>();
  const wrapper = shallowRef<HTMLDivElement | null>(null);
  const view = shallowRef<HTMLDivElement | null>(null);
  const content = shallowRef<HTMLDivElement | null>(null);
  const results = shallowRef<HTMLDivElement | null>(null);
  const id = useId();
  const readCompact = useDraft<boolean>();
  const watchWidth = useAfterPatch();
  const revealInput = useAfterPatch();
  const readDismissable = useDismissable();
  const readPopoverPosition = usePopoverPosition();
  const readOutsideClose = useOutsideClose();
  const returnTarget = shallowRef<HTMLElement | null>(null);
  const readFocusTrap = useFocusTrap();
  const readScrollLock = useScrollLock();
  const fitViewport = useAfterPatch();
  const watchVisibility = useAfterPatch();
  return ({
    children,
    class: className,
    labels,
    layout = "auto",
    result,
    resultClassName,
  }) => {
    const l = {
      ...SEARCH_LABELS,
      ...labels,
    };
    const [active, setActive] = readActive(false);
    const [compact, setCompact] = readCompact(false);
    watchWidth(() => {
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
    revealInput(() => {
      if (active && !fullScreen && wrapper.value) revealField(wrapper.value);
    }, [active, fullScreen]);
    const {mounted, exiting} = readDismissable(open && !fullScreen, 150);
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
    const pos = readPopoverPosition(wrapper, results, docked, {
      gap: RESULT_GAP,
      matchWidth: true,
      fitHeight: true,
    });
    readOutsideClose(
      wrapper,
      () => setActive(false),
      active && !fullScreen,
      results,
    );
    const trap = readFocusTrap(
      view,
      fullScreen,
      "input",
      undefined,
      returnTarget,
    );
    readScrollLock(fullScreen);
    fitViewport(() => {
      const node = content.value;
      if (!fullScreen || !node) return;
      returnTarget.value = null;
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
    watchVisibility(() => {
      if (
        !open ||
        fullScreen ||
        !wrapper.value ||
        typeof IntersectionObserver === "undefined"
      )
        return;
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) setActive(false);
      });
      observer.observe(wrapper.value);
      return () => observer.disconnect();
    }, [open, fullScreen]);
    const input = () => wrapper.value?.querySelector("input");
    const close = (reason: "back" | "result" | "escape") => {
      // Back and selection end editing. Let the trap restore focus once
      // instead of briefly waking the on-screen keyboard on dismissal.
      if (fullScreen && reason !== "escape") returnTarget.value = wrapper.value;
      else
        input()?.focus({
          preventScroll: true,
        });
      setActive(false);
    };
    const handleFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (
        !fullScreen &&
        next &&
        !wrapper.value?.contains(next) &&
        !results.value?.contains(next)
      )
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
      if (!open || (event.key !== "ArrowDown" && event.key !== "ArrowUp"))
        return;
      const items = Array.from(
        results.value?.querySelectorAll<HTMLElement>(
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
    // Docked results live outside the field's keyboard and focus handlers.
    const panel = (
      <div
        ref={results}
        id={id}
        role="group"
        aria-label={l.results}
        onKeydown={fullScreen ? undefined : handleKey}
        onFocusout={fullScreen ? undefined : handleFocusOut}
        aria-hidden={!open || undefined}
        inert={!open}
        class={cn(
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
        style={lengths(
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
              },
        )}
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
        tabindex={-1}
        style={lengths(
          anchorName
            ? {
                anchorName,
              }
            : undefined,
        )}
        class={cn(
          "relative h-14 w-full min-w-0 max-w-[720px] rounded-[28px] text-on-surface focus-visible:outline-3 focus-visible:outline-secondary",
          className,
        )}
        onKeydown={handleKey}
        onFocusout={handleFocusOut}>
        {/* The field paints above an unbroken scrim. A moving cutout in
          the scrim would lag behind the field during native scrolling. */}
        {docked && open && (
          <div
            aria-hidden="true"
            data-search-scrim=""
            class="pointer-events-none fixed inset-0 z-[var(--md-sys-z-dropdown)] bg-scrim/32"
          />
        )}
        <div
          ref={view}
          role={fullScreen ? "dialog" : undefined}
          aria-modal={fullScreen || undefined}
          aria-label={fullScreen ? l.search : undefined}
          tabindex={fullScreen ? -1 : undefined}
          class={
            fullScreen
              ? "fixed inset-0 z-[var(--md-sys-z-modal)] overflow-clip bg-surface-container-low"
              : open && mounted
                ? "relative z-[var(--md-sys-z-dropdown)]"
                : undefined
          }>
          <div
            ref={content}
            class={
              fullScreen
                ? "absolute inset-x-0 top-0 flex h-full flex-col overflow-hidden p-3"
                : "contents"
            }>
            <div
              class="flex h-14 w-full shrink-0 items-center rounded-[28px] bg-surface-container-high focus-within:outline-2 focus-within:outline-primary"
              onFocusin={(event) => {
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
                  class="state-layer ml-1 flex size-12 shrink-0 items-center justify-center rounded-full text-on-surface-variant">
                  <svg
                    aria-hidden="true"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2">
                    <path d="M20 12H4m8-8-8 8 8 8" />
                  </svg>
                </button>
              )}
              <SearchContext.Provider
                value={{
                  resultsId: open ? id : undefined,
                  fullScreen,
                }}>
                {children}
              </SearchContext.Provider>
            </div>
            <span class="sr-only" role="status" aria-live="polite">
              {open ? l.results : ""}
            </span>
            {fullScreen
              ? open && panel
              : mounted &&
                overlay(
                  panel,
                  wrapper.value?.closest('[aria-modal="true"]') ??
                    document.body,
                )}
          </div>
        </div>
      </div>
    );
  };
});
const Search: typeof SearchRoot & {
  Item: typeof SearchItem;
  Input: typeof SearchInput;
} = Object.assign(SearchRoot, {Item: SearchItem, Input: SearchInput});

export {Search};
