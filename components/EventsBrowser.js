"use client";

import { useState } from "react";
import EventList from "@/components/EventList";
import Pagination from "@/components/Pagination";
import { scrollerFor } from "@/components/ProjectSectionLink";

const PAGE_SIZE = 8;

function matchesEvent(event, query) {
  const text = [event.name?.zh, event.name?.en, event.team?.zh, event.team?.en]
    .filter(Boolean)
    .join(" ");
  return text.toLowerCase().includes(query);
}

/** All-years event list. The search box filters titles and team names without leaving the page. */
export default function EventsBrowser({ events, initialPage = 1, initialOpenId = null }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(initialPage);
  const [openId, setOpenId] = useState(initialOpenId);

  const keyword = query.trim().toLowerCase();
  const filtered = keyword ? events.filter((event) => matchesEvent(event, keyword)) : events;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const shown = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const goTo = (next) => {
    setPage(next);
    setOpenId(null);
    const header = document.querySelector("[data-sticky-header]");
    const scroller = header && scrollerFor(header);
    if (scroller) scroller.scrollTop = 0;
  };

  return (
    <>
      <div data-sticky-header className="sticky top-0 z-10 -mx-5 bg-paper px-5 md:-mx-[46px] md:px-[46px]">
        <div className="flex items-center justify-between gap-4 pb-6">
          <h1 className="shrink-0 text-label font-semibold">
            活動 <span lang="en">EVENTS</span>
          </h1>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
              setOpenId(null);
            }}
            placeholder="搜尋"
            aria-label="搜尋活動"
            className="w-36 min-w-0 border border-ink bg-paper px-2 py-1 text-sm outline-none placeholder:text-muted md:w-56"
          />
        </div>
        <div className="border-b border-ink" />
      </div>
      <div>
        {shown.length ? (
          <EventList
            key={`${keyword}:${current}:${openId ?? ""}`}
            events={shown}
            detailLink
            showTeam
            initialOpenId={shown.some((event) => event.id === openId) ? openId : null}
            topBorder={false}
          />
        ) : (
          <p className="py-6 text-sm text-zinc-500">{keyword ? "沒有符合的活動。" : "No events."}</p>
        )}
        <Pagination page={current} pageCount={pageCount} onChange={goTo} />
      </div>
    </>
  );
}
