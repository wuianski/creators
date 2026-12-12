import Image from "next/image";
import Bilingual from "@/components/Bilingual";
import SiteShell from "@/components/shell/SiteShell";
import { publications } from "@/content/publications";
import { getDefaultYear } from "@/lib/graphql/queries/labs";

export const instant = false;

export const metadata = { title: "出版 Publish", alternates: { canonical: "/publications" } };

function Cover({ book }) {
  const image = book.coverUrl ? (
    <Image src={book.coverUrl} alt="" width={192} height={256} className="h-auto w-48" />
  ) : (
    <div className="aspect-[3/4] w-48 bg-zinc-100" aria-hidden />
  );
  if (!book.pdfUrl) return image;

  const title = book.title.zh || book.title.en;
  return (
    <a href={book.pdfUrl} download aria-label={`下載 PDF Download: ${title}`} className="block w-48 hover:opacity-80">
      {image}
    </a>
  );
}

export default async function PublicationsPage() {
  const year = await getDefaultYear();

  return (
    <SiteShell year={year} header={false}>
      <main className="flex flex-1 flex-col gap-10 px-5 pb-16 md:px-[46px]">
        <h1 className="text-label font-semibold">
          出版 <span lang="en">PUBLISH</span>
        </h1>
        <ul className="flex flex-col gap-12">
          {publications.map((book) => (
            <li key={book.id} className="grid gap-6 md:grid-cols-[1fr_1.2fr_12rem]">
              <Bilingual value={book.title} as="h2" className="font-medium" />
              <p lang="zh-Hant" className="text-sm leading-7">
                {book.description.zh}
              </p>
              <Cover book={book} />
            </li>
          ))}
        </ul>
      </main>
    </SiteShell>
  );
}
