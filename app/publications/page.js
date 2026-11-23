import Image from "next/image";
import Bilingual from "@/components/Bilingual";
import SiteHeader from "@/components/SiteHeader";
import { publications } from "@/content/publications";
import { getDefaultYear } from "@/lib/graphql/queries/labs";

export const metadata = { title: "出版 Publish", alternates: { canonical: "/publications" } };

export default async function PublicationsPage() {
  const year = await getDefaultYear();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10">
      <SiteHeader currentYear={year} />
      <h1 className="text-xs font-semibold">
        出版 <span lang="en">PUBLISH</span>
      </h1>
      <ul className="flex flex-col gap-12">
        {publications.map((book) => (
          <li key={book.id} className="grid gap-6 md:grid-cols-[1fr_1.2fr_12rem]">
            <Bilingual value={book.title} as="h2" className="font-medium" />
            <p lang="zh-Hant" className="text-sm leading-7">
              {book.description.zh}
            </p>
            {book.coverUrl ? (
              <Image src={book.coverUrl} alt="" width={192} height={256} className="h-auto w-48" />
            ) : (
              <div className="aspect-[3/4] w-48 bg-zinc-100" aria-hidden />
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
