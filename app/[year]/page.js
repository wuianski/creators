import Link from "next/link";
import { notFound } from "next/navigation";
import Bilingual from "@/components/Bilingual";
import SectionLabel from "@/components/SectionLabel";
import SiteShell from "@/components/shell/SiteShell";
import Ticker from "@/components/shell/Ticker";
import { getObservers } from "@/lib/graphql/queries/contributors";
import { getAnnualEvents, getUpcomingEvents } from "@/lib/graphql/queries/events";
import { getYear, getYears } from "@/lib/graphql/queries/labs";
import { getLabProjects } from "@/lib/graphql/queries/projects";

// The page awaits params at the top level; every known year is prerendered by generateStaticParams.
export const instant = false;

export async function generateStaticParams() {
  const years = await getYears();
  return years.filter((y) => y.hasProjects).map((y) => ({ year: y.year }));
}

export async function generateMetadata({ params }) {
  const { year } = await params;
  const lab = await getYear(year);
  return lab ? { title: lab.name, alternates: { canonical: `/${year}` } } : {};
}

export default async function YearPage({ params }) {
  const { year } = await params;
  const lab = await getYear(year);
  if (!lab) notFound();

  const [projects, events, observers, upcoming] = await Promise.all([
    getLabProjects(lab.labId),
    getAnnualEvents(lab.labId),
    getObservers(),
    getUpcomingEvents(lab.labId),
  ]);

  return (
    <SiteShell year={year} fill active="home" slot={<Ticker year={year} events={upcoming} />}>
      <h1 className="sr-only">{lab.name}</h1>
      <main className="mt-(--main-offset) grid min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-none lg:grid-cols-[minmax(0,1fr)_var(--aside-width)] lg:overflow-hidden">
        <section
          id="projects"
          className="min-h-0 px-5 pb-10 scrollbar-none md:px-[46px] lg:overflow-y-auto lg:overscroll-contain lg:border-r lg:border-ink"
        >
          <div className="flex justify-between bg-paper pt-6 pb-[13px] lg:sticky lg:top-0 lg:z-10">
            <SectionLabel zh="團隊" en="CREATORS" as="h2" />
            <SectionLabel zh="計畫" en="PROJECTS" />
          </div>
          {projects.length ? (
            <ul className="divide-y divide-ink border-t border-ink">
              {projects.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/${year}/projects/${p.id}`}
                    className="grid gap-x-8 gap-y-1 pt-[11px] pb-[18px] text-body hover:opacity-60 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
                  >
                    <Bilingual value={p.team} />
                    <Bilingual value={p.title} className="sm:text-right" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-t border-ink pt-3 text-body text-muted">No projects for {year} in the backend yet.</p>
          )}
        </section>

        <aside className="flex min-h-0 flex-col gap-[50px] px-5 pt-6 pb-10 scrollbar-none md:px-[45px] lg:overflow-y-auto lg:overscroll-contain">
          <section id="observers">
            <SectionLabel zh="年度觀察團" en="REVIEWING OBSERVER" as="h2" className="pb-[13px]" />
            <ul className="divide-y divide-ink border-t border-ink">
              {observers.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-4 py-[13px]">
                  <span className="text-body">
                    {o.name.zh}
                    {o.name.zh && o.name.en ? " " : null}
                    {o.name.en ? <span lang="en">{o.name.en}</span> : null}
                  </span>
                  <span className="shrink-0 text-tag">
                    {o.role.zh} <span lang="en">{o.role.en}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section id="events">
            <SectionLabel zh="年度活動" en="EVENTS" as="h2" className="pb-[13px]" />
            <div className="border-t border-ink pt-[11px] text-body">
              {events.length ? (
                <ul className="flex flex-col gap-3">
                  {events.map((e) => (
                    <li key={e.id}>
                      <Link href={`/${year}/events`} className="hover:opacity-60">
                        <Bilingual value={e.name} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">No annual events for {year} in the backend yet.</p>
              )}
            </div>
          </section>
        </aside>
      </main>
    </SiteShell>
  );
}
