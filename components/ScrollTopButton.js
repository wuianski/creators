"use client";

import { useEffect, useRef, useState } from "react";
import { scrollerFor } from "@/components/ProjectSectionLink";

/**
 * Fixed round TOP button above the bottom bar, centered by default (`className` can override `left`);
 * fades in after scrolling past one viewport height.
 */
export default function ScrollTopButton({ className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      const scroller = ref.current && scrollerFor(ref.current);
      const top = scroller ? scroller.scrollTop : window.scrollY;
      setVisible(top > window.innerHeight);
    };
    update();
    // Scroll events don't bubble; capture catches whichever container scrolls at this breakpoint.
    document.addEventListener("scroll", update, { capture: true, passive: true });
    window.addEventListener("resize", update);
    return () => {
      document.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={() => {
        const scroller = scrollerFor(ref.current);
        (scroller ?? window).scrollTo({ top: 0, behavior: "smooth" });
      }}
      className={`fixed bottom-[calc(var(--bar-height)+12px)] left-1/2 z-(--z-top) flex size-14 -translate-x-1/2 items-center justify-center rounded-full border border-ink bg-ink font-display text-sm tracking-[-0.05em] text-paper transition-opacity duration-300 hover:bg-paper hover:text-ink ${className} ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      TOP
    </button>
  );
}
