"use client";

import { animate } from "animejs/animation";
import { scrambleText } from "animejs/text";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Bilingual from "@/components/Bilingual";
import SectionLabel from "@/components/SectionLabel";

const CJK_CHARS =
  "的一是不了人我在有者他這大來上台個到說們為子和你地出道也時要就會可下過生對年能得著同樣現面前意心山水風月日";

const running = new WeakMap();

function scramble(el, chars, delay = 0) {
  const text = el?.dataset.text;
  
  if (!el || !text) return;
  running.get(el)?.pause();
  const anim = animate(el, {
    innerHTML: scrambleText({
      text,
      chars,
      from: "left",
      cursor: false,
      perturbation: 0.35,
      revealDelay:300,
    }),
    duration: 1000,
    delay,
  });
  running.set(el, anim);
}

function scrambleRow(row, delay = 0) {
  if (!row) return;
  row.querySelectorAll("[data-scramble]").forEach((el, i) => {
    scramble(el, el.dataset.scramble === "en" ? 'a-zA-Z0-9' : 'shades', delay + i * 50);
  });
}

function TeamName({ value }) {
  if (!value?.zh && !value?.en) return null;
  return (
    <span className="font-medium">
      {value.zh ? (
        <span className="block" data-scramble="cjk" data-text={value.zh}>
          {value.zh}
        </span>
      ) : null}
      {value.en ? (
        <span lang="en" className="block" data-scramble="en" data-text={value.en}>
          {value.en}
        </span>
      ) : null}
    </span>
  );
}

/**
 * 團隊 / 計畫 column: cursor-centered hover photo (portaled so it can
 * overflow) and Anime.js scramble on team names.
 */
export default function ProjectHover({ year, projects }) {
  const colRef = useRef(null);
  const layerRef = useRef(null);
  const [ready, setReady] = useState(false);

  const photos = projects
    .map((p) => ({ id: String(p.id), src: p.featuredUrl || p.coverUrl }))
    .filter((p) => p.src);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return undefined;

    const col = colRef.current;
    const layer = layerRef.current;
    if (!col) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = reduce ? 1 : 0.18;
    const pos = { tx: 0, ty: 0, cx: 0, cy: 0, snapped: false, raf: 0 };
    let activeId = "";
    let scrambleId = "";

    const apply = () => {
      pos.raf = 0;
      pos.cx += (pos.tx - pos.cx) * ease;
      pos.cy += (pos.ty - pos.cy) * ease;
      if (layer) {
        layer.style.transform = `translate3d(${pos.cx}px, ${pos.cy}px, 0) translate(-50%, -50%)`;
      }
      if (Math.abs(pos.tx - pos.cx) > 0.15 || Math.abs(pos.ty - pos.cy) > 0.15) {
        pos.raf = requestAnimationFrame(apply);
      }
    };

    const moveTo = (x, y) => {
      pos.tx = x;
      pos.ty = y;
      if (!pos.snapped) {
        pos.cx = x;
        pos.cy = y;
        pos.snapped = true;
      }
      if (!pos.raf) pos.raf = requestAnimationFrame(apply);
    };

    const showPhoto = (id) => {
      if (!layer || id === activeId) return;
      activeId = id;
      layer.classList.toggle("is-on", Boolean(id));
      for (const el of layer.children) {
        el.classList.toggle("is-on", el.dataset.project === id);
      }
    };

    const onMove = (e) => {
      moveTo(e.clientX, e.clientY);
      const row = e.target.closest("[data-project]");
      showPhoto(row ? row.getAttribute("data-project") : "");
    };

    const onOver = (e) => {
      const row = e.target.closest("[data-project]");
      if (!row || row.getAttribute("data-project") === scrambleId) return;
      if (row.contains(e.relatedTarget)) return;
      scrambleId = row.getAttribute("data-project");
      if (!reduce) scrambleRow(row);
    };

    const onFocus = (e) => {
      const row = e.target.closest("[data-project]");
      if (!row) return;
      const id = row.getAttribute("data-project");
      showPhoto(id);
      if (id !== scrambleId && !reduce) {
        scrambleId = id;
        scrambleRow(row);
      }
      const r = row.getBoundingClientRect();
      moveTo(r.left + r.width / 2, r.top + r.height / 2);
    };

    const onLeave = () => {
      showPhoto("");
      scrambleId = "";
      pos.snapped = false;
    };

    const onFocusOut = (e) => {
      if (!col.contains(e.relatedTarget)) onLeave();
    };

    col.addEventListener("pointermove", onMove, { passive: true });
    col.addEventListener("pointerover", onOver);
    col.addEventListener("pointerleave", onLeave);
    col.addEventListener("focusin", onFocus);
    col.addEventListener("focusout", onFocusOut);

    if (!reduce) {
      col.querySelectorAll("#projects li[data-project]").forEach((row, i) => {
        scrambleRow(row, i * 70);
      });
    }

    return () => {
      col.removeEventListener("pointermove", onMove);
      col.removeEventListener("pointerover", onOver);
      col.removeEventListener("pointerleave", onLeave);
      col.removeEventListener("focusin", onFocus);
      col.removeEventListener("focusout", onFocusOut);
      if (pos.raf) cancelAnimationFrame(pos.raf);
      col.querySelectorAll("[data-scramble]").forEach((el) => {
        running.get(el)?.pause();
        if (el.dataset.text) el.textContent = el.dataset.text;
      });
    };
  }, [ready]);

  return (
    <div ref={colRef} className="relative flex flex-col lg:min-h-0">
      <div className="relative shrink-0 bg-paper px-5 md:px-[46px]">
        <div className="photo-contrast relative z-(--z-header) flex justify-between border-b border-ink pb-[13px]">
          <SectionLabel zh="團隊" en="CREATORS" as="h2" />
          <SectionLabel zh="計畫" en="PROJECTS" />
        </div>
      </div>
      <section
        id="projects"
        className="relative z-(--z-projects) lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:scrollbar-none"
      >
        {projects.length ? (
          <ul className="divide-y divide-ink px-5 pb-10 md:px-[46px]">
            {projects.map((p) => (
              <li key={p.id} data-project={p.id}>
                <Link
                  href={`/${year}/projects/${p.id}`}
                  className="grid gap-x-8 gap-y-1 pt-[3px] pb-[18px] text-body tracking-name md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
                >
                  <TeamName value={p.team} />
                  <Bilingual value={p.title} className="font-normal md:text-right" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 pt-3 pb-10 text-body text-muted md:px-[46px]">
            No projects for {year} in the backend yet.
          </p>
        )}
      </section>
      {ready && photos.length
        ? createPortal(
            <div ref={layerRef} className="project-photo-follow" aria-hidden="true">
              {photos.map((p) => (
                <div key={p.id} className="project-photo" data-project={p.id}>
                  <Image src={p.src} alt="" fill sizes="100vw" className="object-cover" />
                </div>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
