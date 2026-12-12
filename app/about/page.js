import Image from "next/image";
import RichText from "@/components/RichText";
import SiteShell from "@/components/shell/SiteShell";
import { aboutLinks } from "@/content/about";
import { getAbout } from "@/lib/graphql/queries/about";
import { getDefaultYear } from "@/lib/graphql/queries/labs";

export const instant = false;

export const metadata = { title: "About", alternates: { canonical: "/about" } };

function Links() {
  return (
    <ul className="flex justify-between gap-4 self-end text-[10px]">
      {aboutLinks.map((link) => (
        <li key={link.label}>
          {link.url ? (
            <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
              {link.label}
            </a>
          ) : (
            <span className="text-muted" title="URL not provided yet">
              {link.label}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default async function AboutPage() {
  const [year, about] = await Promise.all([getDefaultYear(), getAbout()]);
  const photos = (about?.photos ?? []).map((photo) => (
    <Image
      key={photo.id}
      src={photo.url}
      alt={photo.alt}
      width={960}
      height={720}
      sizes="(min-width: 768px) 33vw, 100vw"
      className="aspect-[4/3] w-full object-cover"
    />
  ));
  const zh = <RichText key="zh" html={about?.description.zh} lang="zh-Hant" className="text-sm" />;
  const en = <RichText key="en" html={about?.description.en} lang="en" className="text-sm" />;

  // Design order (3 columns): zh, photo, photo / photo, en, photo / links, photo, photo / remaining photos.
  const cells = [zh, ...photos.slice(0, 3), en, photos[3], <Links key="links" />, ...photos.slice(4)].filter(
    Boolean,
  );

  return (
    <SiteShell year={year} header={false} active="about">
      <main className="flex flex-1 flex-col gap-10 px-5 pb-16 md:px-[46px]">
        {about ? null : (
          <p className="text-muted">About content (lab LAB037) is not in the backend yet.</p>
        )}
        <div className="grid gap-8 md:grid-cols-3">{cells}</div>
      </main>
    </SiteShell>
  );
}
