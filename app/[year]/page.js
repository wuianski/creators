import { notFound } from "next/navigation";
import EventAccordion from "@/components/EventAccordion";
import ObserverAccordion from "@/components/ObserverAccordion";
import ProjectHover from "@/components/ProjectHover";
import ProjectVideo from "@/components/ProjectVideo";
import SectionLabel from "@/components/SectionLabel";
import SiteShell from "@/components/shell/SiteShell";
import Ticker from "@/components/shell/Ticker";
import { getObservers } from "@/lib/graphql/queries/contributors";
import { getAnnualEvents, getUpcomingEvents } from "@/lib/graphql/queries/events";
import { getYear, getYears, getAnnualVideo } from "@/lib/graphql/queries/labs";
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

  const [projects, events, observers, upcoming, annualVideo] = await Promise.all([
    getLabProjects(lab.labId),
    getAnnualEvents(lab.labId),
    getObservers(lab.labId),
    getUpcomingEvents(lab.labId),
    getAnnualVideo(lab.labId),
  ]);

  return (
    <SiteShell year={year} fill active="home" slot={<Ticker year={year} events={upcoming} />}>
      <h1 className="sr-only">{lab.name}</h1>
      <main className="home-main relative mt-(--main-offset) grid min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-none lg:grid-cols-[minmax(0,1fr)_var(--aside-width)] lg:overflow-hidden">
        <ProjectHover year={year} projects={projects} />

        <aside className="year-aside relative flex min-h-0 flex-col max-lg:z-10">
          <div className="flex min-h-0 flex-1 flex-col gap-[50px] px-5 pb-10 scrollbar-none md:px-[45px] lg:overflow-y-auto lg:overscroll-contain">
            {annualVideo ? (
              <section id="annual-video" aria-label={annualVideo.title}>
                <ProjectVideo src={annualVideo.src} poster={annualVideo.posterUrl} title={annualVideo.title} />
              </section>
            ) : null}
            {observers.length ? (
              <section id="observers">
                <SectionLabel zh="年度觀察團" en="REVIEWING OBSERVER" as="h2" className="pb-[13px]" />
                <ObserverAccordion observers={observers} />
              </section>
            ) : null}

            {events.length ? (
              <section id="events">
                <SectionLabel zh="年度活動" en="EVENTS" as="h2" className="pb-[13px]" />
                <EventAccordion events={events} />
              </section>
            ) : null}
          </div>
        </aside>
      </main>
    </SiteShell>
  );
}
