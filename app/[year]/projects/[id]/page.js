import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Bilingual from "@/components/Bilingual";
import EventList from "@/components/EventList";
import RichText from "@/components/RichText";
import SiteHeader from "@/components/SiteHeader";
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

function Section({ id, label, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-label`} className="flex scroll-mt-6 flex-col gap-4 border-t border-black pt-4">
      <h2 id={`${id}-label`} className="text-sm font-semibold">
        {label}
      </h2>
      {children}
    </section>
  );
}

function BilingualHtml({ value }) {
  if (!value.zh && !value.en) return <p className="text-zinc-500">Not provided.</p>;
  return (
    <div className={`grid gap-8 ${value.zh && value.en ? "lg:grid-cols-2" : ""}`}>
      <RichText html={value.zh} lang="zh-Hant" />
      <RichText html={value.en} lang="en" className="text-zinc-700" />
    </div>
  );
}

export default async function ProjectPage({ params }) {
  const { year, id } = await params;
  const project = await getProjectForYear(year, id);
  if (!project) notFound();

  const sections = [
    ["summary", "執行成果摘要 Summary of Outcomes"],
    ["description", "計畫說明 Project Description"],
    ["photos", "照片 Photos"],
    ["events", "公眾活動 Public Events"],
    ["press", "相關報導 Press"],
  ];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10">
      <SiteHeader currentYear={year} />

      <div className="grid gap-10 lg:grid-cols-[18rem_1fr]">
        <aside className="flex flex-col gap-6 text-sm lg:sticky lg:top-6 lg:self-start">
          <div className="flex flex-col gap-1 border-t border-black pt-2">
            <p className="text-xs text-zinc-500">計畫名稱</p>
            <Bilingual value={project.title} as="h1" className="text-lg font-semibold leading-snug" />
          </div>

          <div className="flex flex-col gap-1 border-t border-black pt-2">
            <p className="text-xs text-zinc-500">獲選團隊</p>
            {project.team.length ? (
              project.team.map((m) => <Bilingual key={m.id} value={m.name} className="text-base" />)
            ) : (
              <p>{project.participationDisplay}</p>
            )}
          </div>

          <nav aria-label="Sections" className="flex flex-col border-t border-black">
            {sections.map(([anchor, label]) => (
              <a key={anchor} href={`#${anchor}`} className="border-b border-zinc-300 py-2 hover:underline">
                {label}
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-1 border-t border-black pt-2">
            <p className="text-xs text-zinc-500">進駐類型</p>
            {project.residencyTypes.map((t) => (
              <p key={t.en ?? t.zh}>{[t.zh, t.en].filter(Boolean).join(" ")}</p>
            ))}
          </div>

          <div className="flex flex-col gap-1 border-t border-black pt-2">
            <p className="text-xs text-zinc-500">進駐期間</p>
            <p className="tabular-nums">
              {project.period.start} ~ {project.period.end}
            </p>
          </div>

          {project.hashtags.zh.length || project.hashtags.en.length ? (
            <ul className="flex flex-wrap gap-x-3 gap-y-1 border-t border-black pt-2">
              {[...project.hashtags.zh, ...project.hashtags.en].map((tag) => (
                <li key={tag}>{tag.startsWith("#") ? tag : `#${tag}`}</li>
              ))}
            </ul>
          ) : null}

          <Link href={`/${year}`} className="text-zinc-600 hover:underline">
            ← {year} CREATORS
          </Link>
        </aside>

        <div className="flex min-w-0 flex-col gap-12">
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
          ) : project.coverUrl ? (
            <div className="relative aspect-video w-full bg-zinc-100">
              <Image src={project.coverUrl} alt="" fill sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover" priority />
            </div>
          ) : null}

          <Section id="summary" label="執行成果摘要 Summary of Outcomes">
            <BilingualHtml value={project.summary} />
          </Section>

          <Section id="description" label="計畫說明 Project Description">
            <BilingualHtml value={project.description} />
          </Section>

          <Section id="photos" label="照片 Photos">
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {project.photos.map((photo) => (
                <li key={photo.id} className="relative aspect-[4/3] bg-zinc-100">
                  <Image src={photo.url} alt={photo.alt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
                </li>
              ))}
            </ul>
          </Section>

          <Section id="events" label="公眾活動 Public Events">
            <EventList events={project.events} />
          </Section>

          <Section id="press" label="相關報導 Press">
            {project.press.length ? (
              <ul className="flex flex-col gap-3">
                {project.press.map((item) => (
                  <li key={item.id}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      <Bilingual value={item.title} enClassName="text-zinc-600" />
                    </a>
                    <p className="text-xs text-zinc-500">
                      {[item.publisher?.zh ?? item.publisher?.en, item.publishedDate].filter(Boolean).join(" · ")}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-zinc-500">No press links.</p>
            )}
          </Section>
        </div>
      </div>
    </main>
  );
}
