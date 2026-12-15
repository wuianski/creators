import { notFound } from "next/navigation";
import EventsBrowser from "@/components/EventsBrowser";
import { EventBarSearch, EventSearchProvider } from "@/components/EventSearch";
import SiteShell from "@/components/shell/SiteShell";
import { getLabEvents } from "@/lib/graphql/queries/events";
import { getYear } from "@/lib/graphql/queries/labs";

// Rendered per request: the page number comes from ?page=.
export const instant = false;

const PAGE_SIZE = 8;

/** `?page=` as a positive integer; null when malformed. Missing means page 1. */
function parsePage(value) {
  if (value === undefined) return 1;
  return typeof value === "string" && /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

/**
 * Page to render for this request. `?event=` wins: it opens that event on whichever
 * page holds it. Otherwise `?page=` applies. Returns null when the page number is unusable.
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

async function loadEvents(year) {
  const lab = await getYear(year);
  if (!lab) return null;
  const events = (await getLabEvents(lab.labId)).toSorted((a, b) =>
    (b.startDatetime ?? "").localeCompare(a.startDatetime ?? ""),
  );
  return { lab, events };
}

export async function generateMetadata({ params, searchParams }) {
  const [{ year }, query] = await Promise.all([params, searchParams]);
  const data = await loadEvents(year);
  if (!data) return {};
  const resolved = resolvePage(data.events, query);
  const n = resolved?.page ?? 1;
  return {
    title: `活動 Events · ${data.lab.name}${n > 1 ? ` · ${n}` : ""}`,
    alternates: { canonical: n > 1 ? `/${year}/events?page=${n}` : `/${year}/events` },
  };
}

export default async function EventsPage({ params, searchParams }) {
  const [{ year }, query] = await Promise.all([params, searchParams]);
  const data = await loadEvents(year);
  if (!data) notFound();

  const resolved = resolvePage(data.events, query);
  if (!resolved) notFound();
  const { page, openId } = resolved;

  return (
    <EventSearchProvider>
      <SiteShell year={year} fill slot={<EventBarSearch label={`${year} 活動`} className="h-full px-[31px]" />}>
        <main className="mt-(--main-offset) flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain scrollbar-none px-5 pb-16 md:px-[46px]">
          <EventsBrowser
            key={`${page}:${openId ?? ""}`}
            events={data.events}
            initialPage={page}
            initialOpenId={openId}
            searchLabel={`${year} 活動`}
          />
        </main>
      </SiteShell>
    </EventSearchProvider>
  );
}
