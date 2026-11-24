import { notFound } from "next/navigation";
import EventList from "@/components/EventList";
import SiteShell from "@/components/shell/SiteShell";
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
    <SiteShell year={year}>
      <main className="flex flex-1 flex-col gap-6 px-5 pb-16 md:px-[46px]">
        <h1 className="text-label font-semibold">
          活動 <span lang="en">EVENTS</span>
        </h1>
        <EventList events={events} />
      </main>
    </SiteShell>
  );
}
