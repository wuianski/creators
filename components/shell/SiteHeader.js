import Link from "next/link";

/**
 * Fixed white YEAR CREATORS header. Bottom border lines up with YEAR's bottom edge.
 * CREATORS (top -22px) overflows the bar; YEAR stays top/left -8px.
 */
export default function SiteHeader({ year }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 mx-auto h-(--header-height) w-full max-w-[1440px] overflow-visible border-x border-b border-ink bg-paper">
      <Link
        href={`/${year}`}
        aria-label={`${year} CREATORS`}
        className="relative block h-full w-full leading-none font-display"
      >
        <span className="site-header-year absolute leading-none tracking-year">{year}</span>
        <span className="site-header-creators absolute leading-none tracking-creators">CREATORS</span>
      </Link>
    </header>
  );
}
