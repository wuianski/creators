"use client";

import { createContext, useContext, useState } from "react";

const EventSearchContext = createContext(null);

/** Shares the events-page query between the list and the bottom-bar field. */
export function EventSearchProvider({ children }) {
  const [query, setQuery] = useState("");
  return <EventSearchContext.Provider value={{ query, setQuery }}>{children}</EventSearchContext.Provider>;
}

export function useEventSearch() {
  const value = useContext(EventSearchContext);
  if (!value) throw new Error("EventSearchProvider is missing");
  return value;
}

/** Underlined search: label on the left, field with a magnifying glass. */
export function EventBarSearch({ className = "", label = "活動" }) {
  const { query, setQuery } = useEventSearch();
  return (
    <div className={`flex w-full min-w-0 items-center gap-5 ${className}`}>
      <span className="shrink-0 text-bar font-medium">{label}</span>
      <label className="flex min-w-0 flex-1 items-center gap-2 border-b border-ink">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={`搜尋${label}`}
          className="h-8 w-full min-w-0 bg-transparent text-[14px] outline-none [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
        />
        <svg aria-hidden viewBox="0 0 24 24" className="size-(--text-bar) shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5 21 21" strokeLinecap="round" />
        </svg>
      </label>
    </div>
  );
}
