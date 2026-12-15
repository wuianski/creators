"use client";

import { animate } from "animejs/animation";
import { scrambleText } from "animejs/text";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Bilingual from "@/components/Bilingual";
import { EventBarSearch, useEventSearch } from "@/components/EventSearch";
import Pagination from "@/components/Pagination";
import SectionLabel from "@/components/SectionLabel";

const PAGE_SIZE = 8;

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
      revealDelay: 300,
    }),
    duration: 1000,
    delay,
  });
  running.set(el, anim);
}

function scrambleRow(row, delay = 0) {
  if (!row) return;
  row.querySelectorAll("[data-scramble]").forEach((el, i) => {
    scramble(el, el.dataset.scramble === "en" ? "a-zA-Z0-9" : "shades", delay + i * 50);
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

const COLUMNS =
  "md:grid-cols-[var(--project-col-1)_var(--project-col-2)_minmax(4.5rem,0.4fr)_minmax(0,1fr)]";

function matchesQuery(project, query) {
  const names = (project.observers ?? []).flatMap((observer) => [observer.name?.zh, observer.name?.en]);
  const text = [project.team?.zh, project.team?.en, project.title?.zh, project.title?.en, project.year, ...names]
    .filter(Boolean)
    .join(" ");
  return text.toLowerCase().includes(query);
}

/** Current page of project rows, with the same hover photo and name scramble as the year page. */
function ProjectRows({ projects }) {
  const colRef = useRef(null);
  const layerRef = useRef(null);
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const photos = projects
    .map((p) => ({ id: String(p.id), src: p.featuredUrl || p.coverUrl }))
    .filter((p) => p.src);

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
      if (row) showPhoto(row.getAttribute("data-project"));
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
    <div ref={colRef}>
      <ul id="projects" className="relative z-(--z-projects) divide-y divide-ink pb-10">
        {projects.map((p) => (
          <li key={p.id} data-project={p.id}>
            <Link
              href={`/${p.year}/projects/${p.id}`}
              className={`grid gap-x-8 gap-y-1 pt-[3px] pb-[18px] text-body tracking-name ${COLUMNS}`}
            >
              <TeamName value={p.team} />
              <div className="pb-[18px] md:pb-0 md:text-right">
                <Bilingual value={p.title} className="font-normal" />
              </div>
              <p className="text-[14px] tracking-name tabular-nums md:ml-[60px]">{p.year}</p>
              <div className="text-[14px] tracking-name md:text-right">
                {(p.observers ?? []).map((observer) => {
                  const zh = observer.name?.zh;
                  const en = observer.name?.en;
                  if (!zh && !en) return null;
                  return (
                    <span key={observer.id} className="block font-normal">
                      {zh}
                      {zh && en ? " " : null}
                      {en ? <span lang="en">{en}</span> : null}
                    </span>
                  );
                })}
              </div>
            </Link>
          </li>
        ))}
      </ul>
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

/** All-years project list. Search matches team names and project titles. */
export default function ProjectsBrowser({ projects, initialPage = 1 }) {
  const { query } = useEventSearch();
  const [page, setPage] = useState(initialPage);
  const [seenQuery, setSeenQuery] = useState(query);
  if (query !== seenQuery) {
    setSeenQuery(query);
    setPage(1);
  }

  const keyword = query.trim().toLowerCase();
  const filtered = keyword ? projects.filter((project) => matchesQuery(project, keyword)) : projects;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const shown = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const goTo = (next) => {
    setPage(next);
    const scroller = document.querySelector("[data-projects-scroll]");
    if (scroller) scroller.scrollTop = 0;
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div>
        <h1 className="sr-only">團隊與計畫</h1>
        <EventBarSearch label="團隊與計畫" className="pb-6 md:hidden" />
        <div className={`photo-contrast relative z-(--z-header) grid gap-x-8 border-b border-ink pb-[13px] ${COLUMNS}`}>
          <SectionLabel zh="團隊" en="CREATORS" />
          <SectionLabel zh="計畫" en="PROJECTS" className="md:text-right" />
          <span className="hidden md:block" aria-hidden="true" />
          <SectionLabel zh="觀察員" en="OBSERVER" className="md:text-right" />
        </div>
      </div>
      <div data-projects-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-none pb-16">
        {shown.length ? (
          <ProjectRows key={`${keyword}:${current}`} projects={shown} />
        ) : (
          <p className="py-6 text-sm text-zinc-500">{keyword ? "沒有符合的計畫。" : "No projects."}</p>
        )}
        <Pagination page={current} pageCount={pageCount} onChange={goTo} />
      </div>
    </div>
  );
}
