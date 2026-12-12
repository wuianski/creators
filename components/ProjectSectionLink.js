"use client";

import { useLayoutEffect } from "react";

export function scrollerFor(el) {
  let node = el.parentElement;
  while (node && node !== document.documentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll") return node;
    node = node.parentElement;
  }
  return null;
}

export function scrollProjectSection(id, { smooth = true } = {}) {
  const el = document.getElementById(id);
  if (!el) return;

  const scroller = scrollerFor(el);
  const align = document.querySelector("[data-aside-align]");
  const targetY = align?.getBoundingClientRect().top
    ?? scroller?.getBoundingClientRect().top
    ?? 0;

  if (!scroller) {
    window.scrollTo({
      top: el.getBoundingClientRect().top - targetY + window.scrollY,
      behavior: smooth ? "smooth" : "instant",
    });
    return;
  }

  scroller.scrollTo({
    top: el.getBoundingClientRect().top - targetY + scroller.scrollTop,
    behavior: smooth ? "smooth" : "instant",
  });
}

export function ProjectHashScroll() {
  useLayoutEffect(() => {
    const id = window.location.hash.replace(/^#/, "");
    if (id) scrollProjectSection(id, { smooth: false });
  }, []);
  return null;
}

export default function ProjectSectionLink({ href, className, children, ...props }) {
  return (
    <a
      href={href}
      className={className}
      {...props}
      onClick={(e) => {
        const id = href.startsWith("#") ? href.slice(1) : "";
        if (!id || !document.getElementById(id)) return;
        e.preventDefault();
        scrollProjectSection(id);
        history.replaceState(null, "", href);
      }}
    >
      {children}
    </a>
  );
}
