import Link from "next/link";
import MenuPanel from "@/components/shell/MenuPanel";

/**
 * Fixed bottom bar: about | page slot (ticker, hashtags, …) | menu | home.
 * about / home: bordered cells, white/black, hover and current page invert.
 * On mobile only the menu cell is shown; about and upcoming events live inside the menu.
 */
export default function BottomBar({ year, years, upcoming, slot, active }) {
  const sections = [
    { href: `/${year}#projects`, label: "計劃與團隊" },
    { href: `/${year}#observers`, label: "年度觀察團" },
    { href: `/${year}/events`, label: "活動" },
    { href: "/publications", label: "出版" },
  ];

  const aboutActive = active === "about";
  const homeActive = active === "home";

  return (
    <nav
      aria-label="Site"
      className="site-bottom-bar fixed inset-x-0 bottom-0 z-40 mx-auto h-(--bar-height) w-full max-w-[1440px] bg-paper"
    >
      <Link
        href="/about"
        aria-current={aboutActive ? "page" : undefined}
        className="site-bottom-bar__about flex h-full items-center justify-center font-display text-bar tracking-[-0.1em]"
      >
        about
      </Link>
      <div className="site-bottom-bar__slot flex min-w-0 items-center border-t border-r border-ink">
        {slot}
      </div>
      <MenuPanel year={year} years={years} sections={sections} upcoming={upcoming} />
      <Link
        href={`/${year}`}
        aria-current={homeActive ? "page" : undefined}
        className="site-bottom-bar__home flex h-full items-center justify-center font-display text-bar tracking-[-0.1em]"
      >
        home
      </Link>
    </nav>
  );
}
