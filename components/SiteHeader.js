import Link from "next/link";
import { getYears } from "@/lib/graphql/queries/labs";

export default async function SiteHeader({ currentYear }) {
  const years = await getYears();

  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-black pb-4">
      <Link href={`/${currentYear}`} className="text-4xl font-bold tracking-tight">
        {currentYear} CREATORS
      </Link>
      <nav aria-label="Years" className="flex gap-3 text-sm">
        {years.map((y) =>
          y.hasProjects ? (
            <Link
              key={y.year}
              href={`/${y.year}`}
              aria-current={y.year === currentYear ? "page" : undefined}
              className={y.year === currentYear ? "font-semibold underline" : "hover:underline"}
            >
              {y.year}
            </Link>
          ) : (
            <span key={y.year} className="text-zinc-400" title="No projects in the backend yet">
              {y.year}
            </span>
          ),
        )}
      </nav>
    </header>
  );
}
