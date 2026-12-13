import Link from "next/link";
import HeaderSplitWord from "@/components/shell/HeaderSplitWord";

/**
 * Fixed white YEAR CREATORS header. Bottom border lines up with YEAR's bottom edge.
 * CREATORS (top -22px) overflows the bar; YEAR stays top/left -8px.
 */
export default function SiteHeader({ year, showYear = true }) {
  return (
    <header className="fixed inset-x-0 top-0 z-(--z-header) mx-auto h-(--header-height) w-full overflow-visible border-b border-ink bg-paper">
      <Link
        href={`/${year}`}
        aria-label={showYear ? `${year} CREATORS` : "CREATORS"}
        className="relative block h-full w-full leading-none font-display"
      >
        {showYear ? (
          <HeaderSplitWord className="site-header-year absolute leading-none">{year}</HeaderSplitWord>
        ) : null}
        <HeaderSplitWord className="site-header-creators absolute leading-none">
          CREATORS
        </HeaderSplitWord>
      </Link>
    </header>
  );
}
