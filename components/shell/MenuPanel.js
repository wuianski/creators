"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import Triangle from "@/components/shell/Triangle";

/**
 * The bottom bar's menu cell. Closed: white / black like about and home.
 * Open: grows upward (black panel). On mobile, about and upcoming events live here.
 */
export default function MenuPanel({ year, years, sections, upcoming }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const panelId = useId();
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative h-full min-w-0 flex-1 md:flex-none">
      <div
        className={`absolute inset-x-0 bottom-0 flex max-h-[calc(100dvh-1rem)] flex-col border-t border-ink ${
          open ? "border-l border-ink bg-ink text-paper" : "border-l-0 bg-paper text-ink"
        }`}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className={`flex h-(--bar-height) w-full shrink-0 items-center justify-between px-5 font-display text-bar tracking-[-0.1em] md:h-[calc(var(--bar-height)-1px)] md:px-[31px] ${
            open ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-ink hover:text-paper"
          }`}
        >
          menu
          <Triangle direction={open ? "down" : "up"} />
        </button>

        <div
          id={panelId}
          hidden={!open}
          className="flex min-h-0 flex-col gap-10 overflow-y-auto px-5 pb-10 md:min-h-[494px] md:justify-between md:gap-12 md:px-[31px] md:pb-[40px]"
        >
          <ul className="menu-years font-display text-bar tracking-[-0.1em]">
            {years.map((y) => (
              <li key={y.year}>
                {y.hasProjects ? (
                  <Link
                    href={`/${y.year}`}
                    onClick={close}
                    aria-current={y.year === year ? "page" : undefined}
                    className="hover:opacity-60"
                  >
                    {y.year}
                  </Link>
                ) : (
                  <span className="opacity-40" title="No projects yet">
                    {y.year}
                  </span>
                )}
              </li>
            ))}
          </ul>

          {upcoming.length ? (
            <section className="md:hidden">
              <h2 className="text-label">近期活動 UPCOMING EVENTS</h2>
              <ul className="mt-3 divide-y divide-paper/40 border-t border-paper/40">
                {upcoming.map((e) => (
                  <li key={e.id}>
                    <Link
                      href={`/${year}/events?event=${encodeURIComponent(e.id)}`}
                      onClick={close}
                      className="block py-2 text-body"
                    >
                      <span className="block text-tag tabular-nums opacity-70">{e.schedule?.date}</span>
                      {e.name.zh || e.name.en}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <ul className="text-menu">
            {sections.map((s) => (
              <li key={s.href}>
                <Link href={s.href} onClick={close} className="hover:opacity-60">
                  {s.label}
                </Link>
              </li>
            ))}
            <li className="md:hidden">
              <Link
                href="/about"
                onClick={close}
                className="font-display text-bar tracking-[-0.1em] hover:opacity-60"
              >
                about
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
