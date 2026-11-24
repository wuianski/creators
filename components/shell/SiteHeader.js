import Link from "next/link";

/**
 * The fixed "YEAR CREATORS" title. No background: page content scrolls under the letters.
 * Sizes and crop match the 1440px Figma frame (YEAR 96 / CREATORS 168, top -52).
 */
export default function SiteHeader({ year }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 mx-auto h-(--header-height) w-full max-w-[1440px] overflow-hidden">
      <div aria-hidden className="absolute inset-x-0 top-(--header-line) h-px bg-ink" />
      <Link
        href={`/${year}`}
        aria-label={`${year} CREATORS`}
        className="site-header-title pointer-events-auto absolute leading-none font-display"
      >
        <span className="site-header-year absolute bottom-0 left-0 leading-none font-medium tracking-year">
          {year}
        </span>
        <span className="site-header-creators absolute right-0 bottom-0 text-right leading-none font-bold tracking-creators">
          CREATORS
        </span>
      </Link>
    </header>
  );
}
