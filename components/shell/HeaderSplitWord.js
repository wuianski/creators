"use client";

import { animate } from "animejs/animation";
import { splitText } from "animejs/text";
import { stagger } from "animejs/utils";
import { useLayoutEffect, useRef } from "react";

/** Display word: split-char rise-in on first paint. */
export default function HeaderSplitWord({ children, className }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const split = splitText(el, { chars: true });
    split.addEffect(({ chars }) =>
      animate(chars, {
        y: { from: "-110%" },
        duration: 900,
        delay: stagger(45),
        ease: "out(3)",
        
      }),
    );

    return () => {
      split.revert();
    };
  }, []);

  return (
    <span ref={ref} className={`site-header-split ${className}`}>
      {children}
    </span>
  );
}
