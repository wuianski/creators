import SiteHeader from "@/components/SiteHeader";
import { about } from "@/content/about";
import { getDefaultYear } from "@/lib/graphql/queries/labs";

export const metadata = { title: "About", alternates: { canonical: "/about" } };

export default async function AboutPage() {
  const year = await getDefaultYear();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10">
      <SiteHeader currentYear={year} />
      <div className="grid gap-10 md:grid-cols-2">
        <div lang="zh-Hant" className="flex flex-col gap-3 leading-7">
          {about.intro.zh.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div lang="en" className="flex flex-col gap-3 leading-7">
          {about.intro.en.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
      <ul className="flex gap-8 text-xs">
        {about.links.map((link) => (
          <li key={link.label}>
            {link.url ? (
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {link.label}
              </a>
            ) : (
              <span className="text-zinc-400" title="URL not provided yet">
                {link.label}
              </span>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
