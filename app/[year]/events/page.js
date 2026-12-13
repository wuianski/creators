import { notFound } from "next/navigation";
import EventList from "@/components/EventList";
import Pagination from "@/components/Pagination";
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
  const { page, pageCount, openId } = resolved;

  const shown = data.events.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const hrefFor = (n) => (n > 1 ? `/${year}/events?page=${n}` : `/${year}/events`);

  return (
    <SiteShell year={year} fill>
      <main
        key={`${page}:${openId ?? ""}`}
        className="mt-(--main-offset) flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain scrollbar-none px-5 pb-16 md:px-[46px]"
      >
        <div data-sticky-header className="sticky top-0 z-10 -mx-5 bg-paper px-5 md:-mx-[46px] md:px-[46px]">
          <h1 className="pb-6 text-label font-semibold">
            活動 <span lang="en">EVENTS</span>
          </h1>
          {shown.length ? <div className="border-b border-ink" /> : null}
        </div>
        <div>
          <EventList
            events={shown}
            detailLink
            showTeam
            initialOpenId={openId}
            topBorder={false}
          />
          <Pagination page={page} pageCount={pageCount} hrefFor={hrefFor} />
        </div>
      </main>
    </SiteShell>
  );
}
