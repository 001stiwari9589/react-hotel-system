import { useEffect } from "react";

export default function useAutoScroll(trackRef, count, speed = 40) {
  useEffect(() => {
    const el = trackRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    let paused = false;
    let pos = el.scrollLeft;
    let last = performance.now();
    let frame;

    const tick = (now) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      const copy = el.children[count];
      if (desktop.matches && !paused && copy && el.dataset.animating !== "1") {
        const loop = copy.offsetLeft - el.children[0].offsetLeft;
        if (loop > 0) {
          pos -= speed * dt;
          if (pos <= 0) pos += loop;
          el.scrollLeft = pos;
        }
      } else {
        pos = el.scrollLeft;
      }
      frame = requestAnimationFrame(tick);
    };

    const area = el.parentElement;
    const stop = () => (paused = true);
    const start = () => (paused = false);
    area.addEventListener("mouseenter", stop);
    area.addEventListener("mouseleave", start);
    area.addEventListener("focusin", stop);
    area.addEventListener("focusout", start);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener("mouseenter", stop);
      area.removeEventListener("mouseleave", start);
      area.removeEventListener("focusin", stop);
      area.removeEventListener("focusout", start);
    };
  }, [trackRef, count, speed]);
}
