import { notFound } from "next/navigation";
import ObserversBrowser from "@/components/ObserversBrowser";
import SiteShell from "@/components/shell/SiteShell";
import { getObservers } from "@/lib/graphql/queries/contributors";
import { getDefaultYear, getYears } from "@/lib/graphql/queries/labs";

// Rendered per request: the page number comes from ?page=.
export const instant = false;

const PAGE_SIZE = 6;

/** `?page=` as a positive integer; null when malformed. Missing means page 1. */
function parsePage(value) {
  if (value === undefined) return 1;
  return typeof value === "string" && /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

/** Observer rosters of every CREATORS year, newest year first. */
async function loadAllObservers() {
  const years = await getYears();
  const perYear = await Promise.all(
    years.map(async (y) => {
      const observers = await getObservers(y.labId);
      return observers.map((observer) => ({
        ...observer,
        id: `${y.year}-${observer.id}`,
      }));
    }),
  );
  return perYear.flat();
}

export async function generateMetadata({ searchParams }) {
  const query = await searchParams;
  const observers = await loadAllObservers();
  const pageCount = Math.max(1, Math.ceil(observers.length / PAGE_SIZE));
  const page = parsePage(query.page);
  const n = page && page <= pageCount ? page : 1;
  return {
    title: `年度觀察團 Reviewing Observer${n > 1 ? ` · ${n}` : ""}`,
    alternates: { canonical: n > 1 ? `/observers?page=${n}` : "/observers" },
  };
}

export default async function AllObserversPage({ searchParams }) {
  const query = await searchParams;
  const [headerYear, observers] = await Promise.all([getDefaultYear(), loadAllObservers()]);
  if (!headerYear) notFound();

  const pageCount = Math.max(1, Math.ceil(observers.length / PAGE_SIZE));
  const page = parsePage(query.page);
  if (!page || page > pageCount) notFound();

  return (
    <SiteShell year={headerYear} showYear={false} fill>
      <main className="mt-(--main-offset) flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain scrollbar-none px-5 pb-16 md:px-[46px]">
        <ObserversBrowser observers={observers} initialPage={page} />
      </main>
    </SiteShell>
  );
}
