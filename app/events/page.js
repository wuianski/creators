import { notFound } from "next/navigation";
import EventsBrowser from "@/components/EventsBrowser";
import { EventBarSearch, EventSearchProvider } from "@/components/EventSearch";
import SiteShell from "@/components/shell/SiteShell";
import { getLabEvents } from "@/lib/graphql/queries/events";
import { getDefaultYear, getYears } from "@/lib/graphql/queries/labs";

// Rendered per request: the page number comes from ?page=.
export const instant = false;

const PAGE_SIZE = 8;

/** `?page=` as a positive integer; null when malformed. Missing means page 1. */
function parsePage(value) {
  if (value === undefined) return 1;
  return typeof value === "string" && /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

/**
 * `?event=` wins: it opens that event on whichever page holds it.
 * Otherwise `?page=` applies. Returns null when the page number is unusable.
 */
function resolvePage(events, { page: pageParam, event: eventParam }) {
  const pageCount = Math.max(1, Math.ceil(events.length / PAGE_SIZE));
  const eventId = typeof eventParam === "string" ? eventParam : null;
  const eventIndex = eventId ? events.findIndex((e) => e.id === eventId) : -1;
  if (eventIndex >= 0) {
    return { page: Math.floor(eventIndex / PAGE_SIZE) + 1, pageCount, openId: eventId };
  }
  const page = parsePage(pageParam);
  return page && page <= pageCount ? { page, pageCount, openId: null } : null;
}

/** Public events of every CREATORS year, newest start date first. */
async function loadAllEvents() {
  const years = await getYears();
  const perYear = await Promise.all(
    years.map(async (y) => getLabEvents(y.labId)),
  );
  const seen = new Set();
  return perYear
    .flat()
    .toSorted((a, b) => (b.startDatetime ?? "").localeCompare(a.startDatetime ?? ""))
    .filter((event) => {
      if (seen.has(event.id)) return false;
      seen.add(event.id);
      return true;
    });
}

export async function generateMetadata({ searchParams }) {
  const query = await searchParams;
  const events = await loadAllEvents();
  const resolved = resolvePage(events, query);
  const n = resolved?.page ?? 1;
  return {
    title: `活動 Events${n > 1 ? ` · ${n}` : ""}`,
    alternates: { canonical: n > 1 ? `/events?page=${n}` : "/events" },
  };
}

export default async function AllEventsPage({ searchParams }) {
  const query = await searchParams;
  const [headerYear, events] = await Promise.all([getDefaultYear(), loadAllEvents()]);
  if (!headerYear) notFound();

  const resolved = resolvePage(events, query);
  if (!resolved) notFound();
  const { page, openId } = resolved;

  return (
    <EventSearchProvider>
      <SiteShell year={headerYear} showYear={false} fill slot={<EventBarSearch label="全部活動" className="h-full px-[31px]" />}>
        <main className="mt-(--main-offset) flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain scrollbar-none px-5 pb-16 md:px-[46px]">
          <EventsBrowser events={events} initialPage={page} initialOpenId={openId} searchLabel="全部活動" />
        </main>
      </SiteShell>
    </EventSearchProvider>
  );
}
