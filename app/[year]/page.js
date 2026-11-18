import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Bilingual from "@/components/Bilingual";
import EventList from "@/components/EventList";
import SiteHeader from "@/components/SiteHeader";
import { getObservers } from "@/lib/graphql/queries/contributors";
import { getLabEvents } from "@/lib/graphql/queries/events";
import { getYear, getYears } from "@/lib/graphql/queries/labs";
import { getLabProjects } from "@/lib/graphql/queries/projects";

const RECENT_EVENTS = 8;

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

  const [projects, events, observers] = await Promise.all([
    getLabProjects(lab.labId),
    getLabEvents(lab.labId),
    getObservers(),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-10">
      <SiteHeader currentYear={year} />

      <section aria-labelledby="projects" className="flex flex-col gap-4">
        <h2 id="projects" className="text-sm font-semibold">
          計畫 PROJECT
        </h2>
        {projects.length ? (
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p, index) => (
              <li key={p.id}>
                <Link href={`/${year}/projects/${p.id}`} className="group flex flex-col gap-3">
                  <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100">
                    {p.coverUrl ? (
                      <Image
                        src={p.coverUrl}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        loading={index < 3 ? "eager" : "lazy"}
                        className="object-cover transition-opacity group-hover:opacity-80"
                      />
                    ) : null}
                  </div>
                  <Bilingual value={p.title} className="font-medium group-hover:underline" enClassName="text-sm text-zinc-600" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-zinc-500">No projects for {year} in the backend yet.</p>
        )}
      </section>

      <div className="grid gap-12 md:grid-cols-2">
        <section aria-labelledby="artists" className="flex flex-col gap-4">
          <h2 id="artists" className="text-sm font-semibold">
            藝術家 ARTIST
          </h2>
          <ul className="flex flex-col gap-2">
            {projects.flatMap((p) =>
              p.artists.map((a) => (
                <li key={`${p.id}-${a.id}`}>
                  <Link href={`/${year}/projects/${p.id}`} className="hover:underline">
                    {[a.name.zh, a.name.en].filter(Boolean).join(" ")}
                  </Link>
                </li>
              )),
            )}
          </ul>
        </section>

        <section aria-labelledby="observers" className="flex flex-col gap-4">
          <h2 id="observers" className="text-sm font-semibold">
            年度觀察團 REVIEWING OBSERVER
          </h2>
          <ul className="flex flex-col gap-2">
            {observers.map((o) => (
              <li key={o.id}>{[o.name.zh, o.name.en].filter(Boolean).join(" ")}</li>
            ))}
          </ul>
          <p className="text-xs text-zinc-500">
            Demo: contributors with the 觀察員 role; not yet linked to a year in the backend.
          </p>
        </section>
      </div>

      <section aria-labelledby="events" className="flex flex-col gap-4">
        <h2 id="events" className="text-sm font-semibold">
          近期活動 EVENTS
        </h2>
        <EventList events={events.slice(0, RECENT_EVENTS)} />
      </section>
    </main>
  );
}
