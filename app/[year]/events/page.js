import { notFound } from "next/navigation";
import EventList from "@/components/EventList";
import SiteHeader from "@/components/SiteHeader";
import { getLabEvents } from "@/lib/graphql/queries/events";
import { getYear, getYears } from "@/lib/graphql/queries/labs";

// The page awaits params at the top level; every known year is prerendered by generateStaticParams.
export const instant = false;

export async function generateStaticParams() {
  const years = await getYears();
  return years.filter((y) => y.hasProjects).map((y) => ({ year: y.year }));
}

export async function generateMetadata({ params }) {
  const { year } = await params;
  const lab = await getYear(year);
  return lab ? { title: `活動 Events · ${lab.name}`, alternates: { canonical: `/${year}/events` } } : {};
}

export default async function EventsPage({ params }) {
  const { year } = await params;
  const lab = await getYear(year);
  if (!lab) notFound();

  const events = await getLabEvents(lab.labId);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10">
      <SiteHeader currentYear={year} />
      <section className="flex flex-col gap-3">
        <h1 className="text-xs font-semibold">
          活動 <span lang="en">EVENTS</span>
        </h1>
        <EventList events={events} />
      </section>
    </main>
  );
}
