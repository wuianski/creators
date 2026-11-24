import Link from "next/link";

/**
 * Fixed white YEAR CREATORS header. Bottom border lines up with YEAR's bottom edge;
 * CREATORS is clipped there. YEAR / CREATORS: top -8px; YEAR left -8px; CREATORS right 0.
 */
export default function SiteHeader({ year }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 mx-auto h-(--header-height) w-full max-w-[1440px] overflow-hidden border-x border-b border-ink bg-paper">
      <Link
        href={`/${year}`}
        aria-label={`${year} CREATORS`}
        className="relative block h-full w-full leading-none font-display"
      >
        <span className="site-header-year absolute leading-none tracking-year">{year}</span>
        <span className="site-header-creators absolute right-0 leading-none tracking-creators">CREATORS</span>
      </Link>
    </header>
  );
}
