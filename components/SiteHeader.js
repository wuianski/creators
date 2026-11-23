import Link from "next/link";
import { getYears } from "@/lib/graphql/queries/labs";

// Temporary navigation until the site shell (step 5): mirrors the design's menu items.
export default async function SiteHeader({ currentYear }) {
  const years = await getYears();
  const sections = [
    { href: `/${currentYear}`, label: "計劃與團隊" },
    { href: `/${currentYear}#observers`, label: "年度觀察團" },
    { href: `/${currentYear}/events`, label: "活動" },
    { href: "/publications", label: "出版" },
    { href: "/about", label: "about" },
  ];

  return (
    <header className="flex flex-col gap-3 border-b border-black pb-4">
      <Link href={`/${currentYear}`} className="text-4xl font-bold tracking-tight">
        {currentYear} CREATORS
      </Link>
      <nav aria-label="Menu" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <ul className="flex gap-3">
          {years.map((y) => (
            <li key={y.year}>
              {y.hasProjects ? (
                <Link
                  href={`/${y.year}`}
                  aria-current={y.year === currentYear ? "page" : undefined}
                  className={y.year === currentYear ? "font-semibold underline" : "hover:underline"}
                >
                  {y.year}
                </Link>
              ) : (
                <span className="text-zinc-400" title="No projects in the backend yet">
                  {y.year}
                </span>
              )}
            </li>
          ))}
        </ul>
        <ul className="flex gap-4">
          {sections.map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="hover:underline">
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
