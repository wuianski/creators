"use client";

import { useState } from "react";
import ObserverAccordion from "@/components/ObserverAccordion";
import Pagination from "@/components/Pagination";
import { scrollerFor } from "@/components/ProjectSectionLink";

const PAGE_SIZE = 6;

function matchesName(observer, query) {
  const name = [observer.name?.zh, observer.name?.en].filter(Boolean).join(" ");
  return name.toLowerCase().includes(query);
}

/** All-years observer list. The search box filters names without leaving the page. */
export default function ObserversBrowser({ observers, initialPage = 1 }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(initialPage);

  const keyword = query.trim().toLowerCase();
  const filtered = keyword ? observers.filter((observer) => matchesName(observer, keyword)) : observers;
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const shown = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const goTo = (next) => {
    setPage(next);
    const header = document.querySelector("[data-sticky-header]");
    const scroller = header && scrollerFor(header);
    if (scroller) scroller.scrollTop = 0;
  };

  return (
    <>
      <div data-sticky-header className="sticky top-0 z-10 -mx-5 bg-paper px-5 md:-mx-[46px] md:px-[46px]">
        <div className="flex items-center justify-between gap-4 pb-6">
          <h1 className="shrink-0 text-label font-semibold">
            年度觀察團 <span lang="en">REVIEWING OBSERVER</span>
          </h1>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="搜尋"
            aria-label="搜尋年度觀察團"
            className="w-36 min-w-0 border border-ink bg-paper px-2 py-1 text-sm outline-none placeholder:text-muted md:w-56"
          />
        </div>
        <div className="border-b border-ink" />
      </div>
      <div>
        {shown.length ? (
          <ObserverAccordion key={`${keyword}:${current}`} observers={shown} topBorder={false} />
        ) : (
          <p className="py-6 text-sm text-zinc-500">{keyword ? "沒有符合的觀察員。" : "No observers."}</p>
        )}
        <Pagination page={current} pageCount={pageCount} onChange={goTo} />
      </div>
    </>
  );
}
