"use client";

import { useLayoutEffect, useState } from "react";
import Bilingual from "@/components/Bilingual";
import { scrollerFor } from "@/components/ProjectSectionLink";
import RichText from "@/components/RichText";

const LIST_GRID =
  "grid w-full min-w-0 grid-cols-1 gap-x-6 @xl:grid-cols-2 @4xl:grid-cols-[minmax(0,0.35fr)_minmax(0,2fr)_minmax(0,1.55fr)_minmax(0,1.5fr)]";
const ROW_GRID =
  "col-span-full grid min-w-0 w-full grid-cols-1 gap-y-2 text-left text-sm @xl:grid-cols-subgrid @xl:items-start";
const CELL = "min-w-0 text-left break-words";

function EventCells({ e }) {
  return (
    <>
      <p className={`${CELL} text-xs text-zinc-500`}>{e.type?.zh ?? e.type?.en}</p>
      <div className={CELL}>
        <Bilingual value={e.name} enClassName="text-zinc-600" />
      </div>
      <p className={`${CELL} tabular-nums`}>
        <span className="block">{e.schedule?.date}</span>
        <span className="block">{e.schedule?.time}</span>
      </p>
      <p className={CELL}>{e.location ? `地點｜${e.location.zh ?? e.location.en}` : null}</p>
    </>
  );
}

/**
 * Event rows that expand to the description; `detailLink` adds a 詳情 link to the event URL.
 * `initialOpenId` opens that row on load and scrolls it to just below a sticky header, if the scroller has one.
 * `topBorder` draws the line above the first row; the events page supplies its own sticky line instead.
 */
export default function EventList({ events, detailLink = false, initialOpenId = null, topBorder = true }) {
  const startOpen = events.some((e) => e.id === initialOpenId) ? initialOpenId : null;
  const [openId, setOpenId] = useState(startOpen);

  useLayoutEffect(() => {
    if (!startOpen) return undefined;
    const row = document.getElementById(`event-row-${startOpen}`);
    const scroller = row && scrollerFor(row);
    if (!row || !scroller) return undefined;
    const sticky = scroller.querySelector("[data-sticky-header]");
    // Re-align when the sticky header grows (its font loads after the first measurement).
    const align = () => {
      const offset = sticky ? sticky.getBoundingClientRect().height : 0;
      const top = row.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
      scroller.scrollTop = Math.max(0, top - offset);
    };
    align();
    const observer = new ResizeObserver(align);
    if (sticky) observer.observe(sticky);
    return () => observer.disconnect();
  }, [startOpen]);

  if (!events.length) return <p className="text-zinc-500">No events.</p>;

  return (
    <div className="@container min-w-0 w-full pb-3">
      <ul className={`${LIST_GRID} ${topBorder ? "border-t border-ink" : ""}`}>
        {events.map((e, i) => {
          const open = e.id === openId;
          const panelId = `program-panel-${e.id}`;
          const last = i === events.length - 1;
          return (
            <li key={e.id} className="contents">
              <button
                type="button"
                id={`event-row-${e.id}`}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : e.id)}
                className={`${ROW_GRID} cursor-pointer py-3 hover:opacity-60 ${!last && !open ? "border-b border-ink" : ""}`}
              >
                <EventCells e={e} />
              </button>
              {open ? (
                <div id={panelId} className={`col-span-full pb-6 ${last ? "" : "border-b border-ink"}`}>
                  <RichText html={e.description.zh} lang="zh-Hant" className="text-sm leading-6" />
                  <RichText html={e.description.en} lang="en" className="mt-4 text-sm leading-6" />
                  {detailLink && e.url ? (
                    <a
                      href={e.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-block text-sm underline underline-offset-2 hover:opacity-60"
                    >
                      詳情
                    </a>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
