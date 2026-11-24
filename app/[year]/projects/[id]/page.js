import Image from "next/image";
import { notFound } from "next/navigation";
import Bilingual from "@/components/Bilingual";
import EventList from "@/components/EventList";
import RichText from "@/components/RichText";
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
    <section id={id} aria-labelledby={`${id}-label`} className="flex scroll-mt-6 flex-col gap-4 border-t border-black pt-3">
      <h2 id={`${id}-label`} className="text-xs font-semibold">
        {zh} <span lang="en">{en}</span>
      </h2>
      {children}
    </section>
  );
}

function BilingualHtml({ value }) {
  if (!value.zh && !value.en) return <p className="text-zinc-500">Not provided.</p>;
  return (
    <div className="flex flex-col gap-4">
      <RichText html={value.zh} lang="zh-Hant" />
      <RichText html={value.en} lang="en" />
    </div>
  );
}

export default async function ProjectPage({ params }) {
  const { year, id } = await params;
  const project = await getProjectForYear(year, id);
  if (!project) notFound();

  const hashtags = project.hashtags.length ? (
    <ul aria-label="Hashtags" className="flex flex-wrap gap-x-[0.8em] px-[18px] text-label uppercase">
      {project.hashtags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  ) : null;

  return (
    <SiteShell year={year} slot={hashtags} menuTone="light">
      <main className="grid flex-1 gap-10 px-5 pb-16 md:px-[46px] lg:grid-cols-[16rem_1fr]">
        <aside className="flex flex-col gap-4 text-sm lg:sticky lg:top-[calc(var(--header-height)+24px)] lg:self-start">
          <div className="flex flex-col gap-1 border-t border-black pt-2">
            <Label zh="計畫名稱" en="PROJECT TITLE" />
            <Bilingual value={project.title} as="h1" className="text-base font-semibold leading-snug" />
          </div>
          <div className="flex flex-col gap-1 border-t border-black pt-2">
            <Label zh="團隊" en="CREATORS" />
            <Bilingual value={project.team} className="text-base font-semibold" />
          </div>
          <nav aria-label="Sections" className="flex flex-col border-t border-black">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="border-b border-black py-2 text-xs hover:underline">
                {s.zh} <span lang="en">{s.en}</span>
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-1 border-t border-black pt-2">
            <Label zh="進駐類型" en="RESIDENCY TYPE" />
            {project.residencyTypes.map((t) => (
              <p key={t.en ?? t.zh} className="font-semibold">
                {[t.zh, t.en].filter(Boolean).join(" ")}
              </p>
            ))}
          </div>
          <div className="flex flex-col gap-1 border-t border-black pt-2">
            <Label zh="進駐期間" en="RESIDENCY PERIOD" />
            <p className="font-semibold tabular-nums">
              {project.period.start} ~ {project.period.end}
            </p>
          </div>
          {project.hashtags.length ? (
            <ul aria-label="Hashtags" className="flex flex-wrap gap-x-3 border-t border-black pt-2 text-xs uppercase md:hidden">
              {project.hashtags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          ) : null}
        </aside>

        <div className="flex min-w-0 flex-col gap-12">
          <section id="description" aria-labelledby="description-label" className="flex flex-col gap-4">
            {project.coverUrl ? (
              <div className="relative aspect-[16/7] w-full bg-zinc-100">
                <Image src={project.coverUrl} alt="" fill sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover" priority />
              </div>
            ) : null}
            <h2 id="description-label" className="border-t border-black pt-3 text-xs font-semibold">
              計畫說明 <span lang="en">PROJECT DESCRIPTION</span>
            </h2>
            <Bilingual value={project.title} as="p" className="text-2xl font-semibold leading-snug" />
            <BilingualHtml value={project.description} />
          </section>

          <Section id="creators" zh="團隊簡介" en="ABOUT THE CREATORS">
            {project.video ? (
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${project.video.youtubeId}`}
                  title={project.video.title.zh ?? project.video.title.en ?? "Video"}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  className="h-full w-full"
                />
              </div>
            ) : null}
            {project.members.length ? (
              project.members.map((m) => (
                <div key={m.id} className="flex flex-col gap-4">
                  <div className="flex items-end justify-between gap-4">
                    <Bilingual value={m.name} className="text-2xl" />
                    {m.imageUrl ? (
                      <Image src={m.imageUrl} alt="" width={64} height={64} className="size-16 rounded-full object-cover" />
                    ) : null}
                  </div>
                  <BilingualHtml value={m.bio} />
                </div>
              ))
            ) : (
              <Bilingual value={project.team} className="text-2xl" />
            )}
          </Section>

          <Section {...SECTIONS[0]}>
            <BilingualHtml value={project.summary} />
          </Section>

          <Section {...SECTIONS[1]}>
            {project.eventPhotos.length ? (
              <ul className="flex snap-x gap-2 overflow-x-auto">
                {project.eventPhotos.map((photo) => (
                  <li key={photo.id} className="relative aspect-[16/9] w-full shrink-0 snap-start bg-zinc-100">
                    <Image src={photo.url} alt={photo.alt} fill sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover" />
                  </li>
                ))}
              </ul>
            ) : null}
            <EventList events={project.events} showDescription />
          </Section>

          <Section {...SECTIONS[2]}>
            {project.advisors.length ? null : <p className="text-zinc-500">Not in the backend yet.</p>}
          </Section>

          <Section {...SECTIONS[3]}>
            {project.observer.person ? null : <p className="text-zinc-500">Observer name not in the backend yet.</p>}
            <ul className="flex flex-col gap-2">
              {project.observer.reports.map((r) => (
                <li key={r.id}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline">
                    {r.title.zh ?? r.title.en}
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </main>
    </SiteShell>
  );
}
