import Image from "next/image";
import Bilingual from "@/components/Bilingual";
import RichText from "@/components/RichText";
import SiteShell from "@/components/shell/SiteShell";
import { getPublications } from "@/lib/graphql/queries/publications";
import { getDefaultYear } from "@/lib/graphql/queries/labs";

export const instant = false;

export const metadata = { title: "出版 Publish", alternates: { canonical: "/publications" } };

function Cover({ book }) {
  if (!book.coverUrl) return <div className="aspect-[3/4] w-48 bg-zinc-100" aria-hidden />;
  return (
    <Image src={book.coverUrl} alt="" width={1086} height={764} className="h-auto w-48" style={{ height: "auto" }} />
  );
}

export default async function PublicationsPage() {
  const [year, publications] = await Promise.all([getDefaultYear(), getPublications()]);

  return (
    <SiteShell year={year} header={false}>
      <main className="flex flex-1 flex-col gap-10 px-5 pb-16 md:px-[46px]">
        <h1 className="sr-only">出版 Publish</h1>
        {publications.length ? (
          <ul className="flex flex-col gap-12">
            {publications.map((book) => (
              <li key={book.id} className="grid gap-6 md:grid-cols-[1fr_1.2fr_12rem]">
                <div className="flex flex-col items-start gap-3">
                  <Bilingual value={book.title} as="h2" className="font-medium" />
                  {book.pdfUrl ? (
                    <a
                      href={book.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-ink px-3 py-1.5 text-sm text-paper"
                    >
                      PDF
                    </a>
                  ) : null}
                </div>
                <div>
                  <RichText html={book.description.zh} lang="zh-Hant" className="text-sm leading-7" />
                  <RichText html={book.description.en} lang="en" className="mt-4 text-sm leading-7" />
                </div>
                <Cover book={book} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">No publications.</p>
        )}
      </main>
    </SiteShell>
  );
}
