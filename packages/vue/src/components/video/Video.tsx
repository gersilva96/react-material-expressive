import {shallowRef} from "vue";
import {
  defineControl,
  type ElementProps,
  useAfterPatch,
} from "../../composables/control";
import {cn} from "../../utils/helpers";
export type VideoProps = ElementProps<"video"> & {
  autoPlay?: boolean;
  playsInline?: boolean;
};

/**
 * Native looping video for ambient/media content: muted, autoplay and
 * inline by default (override via props), object-fit cover. Autoplay is
 * decorative motion lasting >5s, so it is paused under
 * `prefers-reduced-motion: reduce` (WCAG 2.2.2 Pause, Stop, Hide); pass
 * `controls` for an explicit play affordance.
 */
const Video = defineControl<VideoProps>("Video", () => {
  const innerRef = shallowRef<HTMLVideoElement | null>(null);
  const syncPlayback = useAfterPatch();
  return ({
    autoPlay = true,
    class: className,
    loop = true,
    muted = true,
    playsInline = true,
    ref,
    ...props
  }) => {
    syncPlayback(() => {
      const video = innerRef.value;
      if (!video || !autoPlay) return;
      // Keep ambient autoplay paused while the user prefers reduced motion.
      // The `play` listener also catches the browser's autoplay-when-ready,
      // which fires asynchronously (after this effect has run).
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      const pauseIfReduced = () => {
        if (reduced.matches) video.pause();
      };
      const sync = () => {
        if (reduced.matches) video.pause();
        else void video.play().catch(() => {});
      };
      sync();
      video.addEventListener("play", pauseIfReduced);
      reduced.addEventListener("change", sync);
      return () => {
        video.removeEventListener("play", pauseIfReduced);
        reduced.removeEventListener("change", sync);
      };
    }, [autoPlay]);
    return (
      <video
        autoplay={autoPlay}
        class={cn("h-full w-full object-cover", className)}
        loop={loop}
        muted={muted}
        playsinline={playsInline}
        ref={(element) => {
          const node = element as HTMLVideoElement | null;
          innerRef.value = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.value = node;
        }}
        {...props}
      />
    );
  };
});
export {Video};
