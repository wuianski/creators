import Link from "next/link";
import { notFound } from "next/navigation";
import Bilingual from "@/components/Bilingual";
import SiteHeader from "@/components/SiteHeader";
import { getObservers } from "@/lib/graphql/queries/contributors";
import { getAnnualEvents } from "@/lib/graphql/queries/events";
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

function Label({ zh, en }) {
  return (
    <h2 className="text-xs font-semibold">
      {zh} <span lang="en">{en}</span>
    </h2>
  );
}

export default async function YearPage({ params }) {
  const { year } = await params;
  const lab = await getYear(year);
  if (!lab) notFound();

  const [projects, events, observers] = await Promise.all([
    getLabProjects(lab.labId),
    getAnnualEvents(lab.labId),
    getObservers(),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10">
      <SiteHeader currentYear={year} />

      <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
        <section id="projects" className="flex flex-col gap-3">
          <div className="flex justify-between">
            <Label zh="團隊" en="CREATORS" />
            <Label zh="計畫" en="PROJECTS" />
          </div>
          {projects.length ? (
            <ul className="divide-y divide-black border-y border-black">
              {projects.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/${year}/projects/${p.id}`}
                    className="grid gap-4 py-3 hover:bg-zinc-50 sm:grid-cols-2"
                  >
                    <Bilingual value={p.team} />
                    <Bilingual value={p.title} className="sm:text-right" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-zinc-500">No projects for {year} in the backend yet.</p>
          )}
        </section>

        <div className="flex flex-col gap-10">
          <section id="observers" className="flex scroll-mt-6 flex-col gap-3">
            <Label zh="年度觀察團" en="REVIEWING OBSERVER" />
            <ul className="divide-y divide-black border-y border-black">
              {observers.map((o) => (
                <li key={o.id} className="flex items-baseline justify-between gap-4 py-2">
                  <span>{[o.name.zh, o.name.en].filter(Boolean).join(" ")}</span>
                  <span className="text-[10px]">
                    {o.role.zh} <span lang="en">{o.role.en}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section id="events" className="flex flex-col gap-3">
            <Label zh="年度活動" en="EVENTS" />
            {events.length ? (
              <ul className="divide-y divide-black border-y border-black">
                {events.map((e) => (
                  <li key={e.id} className="py-2">
                    <Bilingual value={e.name} />
                    <p className="text-xs tabular-nums text-zinc-500">{e.schedule?.date}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-zinc-500">No annual events for {year} in the backend yet.</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
