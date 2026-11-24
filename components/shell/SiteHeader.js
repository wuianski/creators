import Link from "next/link";

/**
 * Fixed white YEAR CREATORS header. Content starts below it (does not scroll under the letters).
 * YEAR: left 0 / top 0. CREATORS: right 0 / top -8px. Krona One.
 */
export default function SiteHeader({ year }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 mx-auto h-(--header-height) w-full max-w-[1440px] overflow-hidden border-x border-ink bg-paper">
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-ink" />
      <Link
        href={`/${year}`}
        aria-label={`${year} CREATORS`}
        className="relative block h-full w-full leading-none font-display"
      >
        <span className="site-header-year absolute top-0 left-0 leading-none tracking-year">{year}</span>
        <span className="site-header-creators absolute right-0 leading-none tracking-creators">CREATORS</span>
      </Link>
    </header>
  );
}
