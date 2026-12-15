import { notFound } from "next/navigation";
import { EventBarSearch, EventSearchProvider } from "@/components/EventSearch";
import ProjectsBrowser from "@/components/ProjectsBrowser";
import SiteShell from "@/components/shell/SiteShell";
import { getObservers } from "@/lib/graphql/queries/contributors";
import { getDefaultYear, getYears } from "@/lib/graphql/queries/labs";
import { getLabProjects } from "@/lib/graphql/queries/projects";

// Rendered per request: the page number comes from ?page=.
export const instant = false;

const PAGE_SIZE = 8;

/** `?page=` as a positive integer; null when malformed. Missing means page 1. */
function parsePage(value) {
  if (value === undefined) return 1;
  return typeof value === "string" && /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

/** Observers who wrote a published report for each project, roster order, one entry per person. */
function observersByProject(observers) {
  const byProject = new Map();
  for (const observer of observers) {
    for (const assignment of observer.assignments ?? []) {
      if (!assignment.projectId) continue;
      const list = byProject.get(assignment.projectId) ?? [];
      if (!list.some((item) => item.id === observer.id)) {
        list.push({ id: observer.id, name: observer.name });
      }
      byProject.set(assignment.projectId, list);
    }
  }
  return byProject;
}

/** Published projects of every CREATORS year, newest year first, then sequence. */
async function loadAllProjects() {
  const years = await getYears();
  const perYear = await Promise.all(
    years.map(async (y) => {
      const [projects, observers] = await Promise.all([
        getLabProjects(y.labId),
        getObservers(y.labId),
      ]);
      const byProject = observersByProject(observers);
      return projects.map((project) => ({
        ...project,
        year: y.year,
        observers: byProject.get(project.id) ?? [],
      }));
    }),
  );
  const seen = new Set();
  return perYear.flat().filter((project) => {
    if (seen.has(project.id)) return false;
    seen.add(project.id);
    return true;
  });
}

export async function generateMetadata({ searchParams }) {
  const query = await searchParams;
  const projects = await loadAllProjects();
  const pageCount = Math.max(1, Math.ceil(projects.length / PAGE_SIZE));
  const page = parsePage(query.page);
  const n = page && page <= pageCount ? page : 1;
  return {
    title: `團隊與計畫 Projects${n > 1 ? ` · ${n}` : ""}`,
    alternates: { canonical: n > 1 ? `/projects?page=${n}` : "/projects" },
  };
}

export default async function AllProjectsPage({ searchParams }) {
  const query = await searchParams;
  const [headerYear, projects] = await Promise.all([getDefaultYear(), loadAllProjects()]);
  if (!headerYear) notFound();

  const pageCount = Math.max(1, Math.ceil(projects.length / PAGE_SIZE));
  const page = parsePage(query.page);
  if (!page || page > pageCount) notFound();

  return (
    <EventSearchProvider>
      <SiteShell
        year={headerYear}
        showYear={false}
        fill
        slot={<EventBarSearch label="團隊與計畫" className="h-full px-[31px]" />}
      >
        <main className="home-main mt-(--main-offset) flex min-h-0 flex-1 flex-col overflow-hidden px-5 md:px-[46px]">
          <ProjectsBrowser projects={projects} initialPage={page} />
        </main>
      </SiteShell>
    </EventSearchProvider>
  );
}
