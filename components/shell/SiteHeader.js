import Link from "next/link";
import HeaderSplitWord from "@/components/shell/HeaderSplitWord";

/**
 * Fixed white YEAR CREATORS header. Bottom border lines up with YEAR's bottom edge.
 * CREATORS (top -22px) overflows the bar; YEAR stays top/left -8px.
 */
export default function SiteHeader({ year, showYear = true }) {
  return (
    <>
      <div
        aria-hidden
        className="site-header-bar pointer-events-none fixed inset-x-0 top-0 z-[44] mx-auto h-(--header-height) w-full bg-paper"
      />
      <header className="photo-contrast pointer-events-none fixed inset-x-0 top-0 z-[47] mx-auto h-(--header-height) w-full overflow-visible border-b border-ink">
      <Link
        href={`/${year}`}
        aria-label={showYear ? `${year} CREATORS` : "CREATORS"}
        className="pointer-events-auto relative block h-full w-full leading-none font-display"
      >
        {showYear ? (
          <HeaderSplitWord className="site-header-year absolute leading-none">{year}</HeaderSplitWord>
        ) : null}
        <HeaderSplitWord className="site-header-creators absolute leading-none">
          CREATORS
        </HeaderSplitWord>
      </Link>
      </header>
    </>
  );
}
