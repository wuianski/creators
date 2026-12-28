import Image from "next/image";
import { notFound } from "next/navigation";
import Bilingual from "@/components/Bilingual";
import EventList from "@/components/EventList";
import EventPhotoSlider from "@/components/EventPhotoSlider";
import ProjectSectionLink, { ProjectHashScroll } from "@/components/ProjectSectionLink";
import ProjectVideo from "@/components/ProjectVideo";
import RichText from "@/components/RichText";
import ScrollTopButton from "@/components/ScrollTopButton";
import SiteShell from "@/components/shell/SiteShell";
import { getYear, getYears } from "@/lib/graphql/queries/labs";
import { getLabProjects, getProject } from "@/lib/graphql/queries/projects";

// The page awaits params at the top level; every known project is prerendered by generateStaticParams.
export const instant = false;

export async function generateStaticParams() {
  const years = (await getYears()).filter((y) => y.hasProjects);
  const perYear = await Promise.all(
    years.map(async (y) =>
      (await getLabProjects(y.labId)).map((p) => ({ year: y.year, id: p.id })),
    ),
  );
  return perYear.flat();
}

async function getProjectForYear(year, id) {
  if (!/^\d+$/.test(id ?? "")) return null;
  const [lab, project] = await Promise.all([getYear(year), getProject(id)]);
  if (!lab || !project || project.labId !== lab.labId) return null;
  return project;
}

export async function generateMetadata({ params }) {
  const { year, id } = await params;
  const project = await getProjectForYear(year, id);
  if (!project) return {};
  const title = [project.title.zh, project.title.en].filter(Boolean).join(" ");
  return {
    title,
    alternates: { canonical: `/${year}/projects/${id}` },
    openGraph: {
      title,
      url: `/${year}/projects/${id}`,
      ...(project.coverUrl ? { images: [{ url: project.coverUrl }] } : {}),
    },
  };
}

const SECTIONS = [
  { id: "summary", zh: "執行成果摘要", en: "PROJECT SUMMARY" },
  { id: "programs", zh: "公眾活動", en: "PUBLIC PROGRAMS" },
  { id: "consultants", zh: "陪伴顧問", en: "ACCOMPANYING CONSULTANTS" },
  { id: "observer", zh: "年度觀察員", en: "REVIEWING OBSERVER" },
];

function Label({ zh, en, as: Tag = "p" }) {
  return (
    <Tag className="text-xs">
      {zh} <span lang="en">{en}</span>
    </Tag>
  );
}

function Section({ id, zh, en, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-label`} className="flex flex-col border-t border-black">
      <h2 id={`${id}-label`} className="pt-3 pb-8 text-[15px] font-semibold">
        {zh} <span lang="en">{en}</span>
      </h2>
      {children}
    </section>
  );
}

function BilingualHtml({ value }) {
  if (!value.zh && !value.en) return <p className="text-zinc-500">Not provided.</p>;
  return (
    <div className="flex flex-col gap-4 pb-8">
      <RichText html={value.zh} lang="zh-Hant" />
      <RichText html={value.en} lang="en" />
    </div>
  );
}

export default async function ProjectPage({ params }) {
  const { year, id } = await params;
  const project = await getProjectForYear(year, id);
  if (!project) notFound();

  const hasSummary = Boolean(project.summary.zh || project.summary.en);
  const hasConsultants = project.advisors.length > 0;
  const hasPrograms = project.events.length > 0;
  const hasObservers = project.observer.people.length > 0;
  const sections = SECTIONS.filter(
    (s) =>
      (s.id !== "observer" || hasObservers) &&
      (s.id !== "summary" || hasSummary) &&
      (s.id !== "consultants" || hasConsultants) &&
      (s.id !== "programs" || hasPrograms),
  );
  const hashtags = project.hashtags.length ? (
    <ul aria-label="Hashtags" className="flex flex-wrap gap-x-[0.8em] px-[18px] text-label uppercase">
      {project.hashtags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  ) : null;

  return (
    <SiteShell year={year} fill slot={hashtags}>
      <main className="relative grid min-h-0 flex-1 overflow-y-auto overscroll-contain pt-(--main-offset) scrollbar-none lg:grid-cols-[400px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:overflow-hidden">
        <aside className="flex min-h-0 flex-col px-5 text-sm md:px-[45px] lg:overflow-hidden lg:border-r lg:border-ink">
          <div className="shrink-0">
            <ProjectSectionLink
              href="#description"
              data-aside-align
              className="flex flex-col gap-2 border-t border-ink pt-2 hover:opacity-60 pb-2"
            >
              <Label zh="計畫名稱" en="PROJECT TITLE" />
              <Bilingual value={project.title} as="h1" className="text-body font-medium" />
            </ProjectSectionLink>
            <ProjectSectionLink href="#creators" className="flex flex-col gap-2 border-t border-ink pt-2 hover:opacity-60 pb-2">
              <Label zh="團隊" en="CREATORS" />
              <Bilingual value={project.team} className="text-body font-medium" />
            </ProjectSectionLink>
          </div>
          <nav
            aria-label="Sections"
            className="flex flex-col border-t border-ink lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:scrollbar-none"
          >
            {sections.map((s) => (
              <ProjectSectionLink key={s.id} href={`#${s.id}`} className="border-b border-ink py-2 text-xs hover:opacity-60">
                {s.zh} <span lang="en">{s.en}</span>
              </ProjectSectionLink>
            ))}
          </nav>
          <div className="mt-auto shrink-0">
            <div className="flex flex-col gap-2 border-t border-ink pt-2 pb-2 max-lg:border-t-0">
              <Label zh="進駐類型" en="RESIDENCY TYPE" />
              {project.residencyTypes.map((t) => (
                <p key={t.en ?? t.zh} className="font-semibold">
                  {[t.zh, t.en].filter(Boolean).join(" ")}
                </p>
              ))}
            </div>
            <div className="flex flex-col gap-2 border-t border-ink pt-2 pb-9">
              <Label zh="進駐期間" en="RESIDENCY PERIOD" />
              <p className="font-semibold tabular-nums">
                {project.period.start} ~ {project.period.end}
              </p>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col px-5 pb-[70vh] scrollbar-none md:px-[46px] lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
          <ProjectHashScroll />
          <ScrollTopButton className="lg:left-[calc(50%+200px)]" />
          {project.coverUrl ? (
            <div className="relative mb-8 aspect-[16/7] w-full bg-zinc-100">
              <Image src={project.coverUrl} alt="" fill sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover" priority />
            </div>
          ) : null}

          <Section id="description" zh="計畫說明" en="PROJECT DESCRIPTION">
            <div className="flex flex-col gap-8">
              <Bilingual value={project.title} as="p" className="text-[32px] font-semibold leading-10" />
              <BilingualHtml value={project.description} />
            </div>
          </Section>

          <Section id="creators" zh="團隊簡介" en="ABOUT THE CREATORS">
            <div className="flex flex-col gap-8">
              {project.video ? (
                <ProjectVideo
                  src={project.video.src}
                  poster={project.video.posterUrl}
                  title={project.video.title.zh ?? project.video.title.en ?? "Video"}
                />
              ) : null}
              {project.members.length ? (
                project.members.map((m) => (
                  <div key={m.id} className="flex flex-col gap-8">
                    <div className="flex items-end justify-between gap-4">
                      <Bilingual value={m.name} className="text-[32px] font-semibold leading-10" />
                      {m.imageUrl ? (
                        <Image src={m.imageUrl} alt="" width={64} height={64} className="size-16 rounded-full object-cover" />
                      ) : null}
                    </div>
                    <BilingualHtml value={m.bio} />
                  </div>
                ))
              ) : (
                <Bilingual value={project.team} className="text-[32px] font-semibold" />
              )}
            </div>
          </Section>

          {hasSummary ? (
            <Section {...SECTIONS[0]}>
              <BilingualHtml value={project.summary} />
            </Section>
          ) : null}

          {hasPrograms ? (
            <Section {...SECTIONS[1]}>
              <div className="flex flex-col gap-8">
                {project.eventPhotos.length ? <EventPhotoSlider photos={project.eventPhotos} /> : null}
                <EventList events={project.events} />
              </div>
            </Section>
          ) : null}

          {hasConsultants ? (
            <Section {...SECTIONS[2]}>
              <div className="flex flex-col gap-8 pb-8">
                {project.advisors.map((m) => (
                  <div key={m.id} className="flex flex-col gap-4">
                    <p className="text-[15px] font-semibold tracking-name">
                      {m.name.zh}
                      {m.name.zh && m.name.en ? " " : null}
                      {m.name.en ? <span lang="en">{m.name.en}</span> : null}
                    </p>
                    {m.bio.zh || m.bio.en ? <BilingualHtml value={m.bio} /> : null}
                  </div>
                ))}
              </div>
            </Section>
          ) : null}

          {hasObservers ? (
            <Section {...SECTIONS[3]}>
              <div className="flex flex-col gap-8 pb-8">
                {project.observer.people.map((person) => (
                  <div key={person.id} className="flex flex-col gap-4">
                    <div>
                      {person.name.zh || person.name.en ? (
                        <p className="text-[15px] font-semibold tracking-name">
                          {person.name.zh}
                          {person.name.zh && person.name.en ? " " : null}
                          {person.name.en ? <span lang="en">{person.name.en}</span> : null}
                          {person.reports.length ? (
                            <span className="text-sm font-normal tracking-normal"> / 觀察報告</span>
                          ) : null}
                        </p>
                      ) : null}
                      {person.reports.map((report) => (
                        <a
                          key={report.id}
                          href={report.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-sm underline underline-offset-2 hover:opacity-60"
                        >
                          {report.title.zh ?? report.title.en}
                        </a>
                      ))}
                    </div>
                    {person.bio.zh || person.bio.en ? <BilingualHtml value={person.bio} /> : null}
                  </div>
                ))}
              </div>
            </Section>
          ) : null}

          {project.hashtags.length ? (
            <ul aria-label="Hashtags" className="flex flex-wrap gap-x-3 border-t border-ink pt-2 pb-3 text-xs uppercase md:hidden">
              {project.hashtags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </main>
    </SiteShell>
  );
}
