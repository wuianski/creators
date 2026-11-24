import Link from "next/link";
import MenuPanel from "@/components/shell/MenuPanel";

/**
 * Fixed bottom bar: about | page slot (ticker, hashtags, …) | menu | home.
 * The menu cell's left edge lines up with the home page's right column (--aside-width).
 * On mobile only the menu cell is shown; about and upcoming events live inside the menu.
 */
export default function BottomBar({ year, years, upcoming, slot, active, menuTone }) {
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
      className="site-bottom-bar fixed inset-x-0 bottom-0 z-40 mx-auto h-(--bar-height) w-full max-w-[1440px] border-x border-t border-ink bg-paper"
    >
      <Link
        href="/about"
        aria-current={aboutActive ? "page" : undefined}
        className={`site-bottom-bar__about flex h-full items-center justify-center border-r border-ink font-display text-bar font-medium tracking-[-0.1em] ${
          aboutActive ? "bg-ink text-paper" : "hover:bg-ink hover:text-paper"
        }`}
      >
        about
      </Link>
      <div className="site-bottom-bar__slot flex min-w-0 items-center overflow-hidden border-r border-ink">
        {slot}
      </div>
      <MenuPanel year={year} years={years} sections={sections} upcoming={upcoming} tone={menuTone} />
      <Link
        href={`/${year}`}
        aria-current={homeActive ? "page" : undefined}
        className={`site-bottom-bar__home flex h-full items-center justify-center border-l border-ink font-display text-bar font-medium tracking-[-0.1em] ${
          homeActive ? "bg-ink text-paper" : "hover:bg-ink hover:text-paper"
        }`}
      >
        home
      </Link>
    </nav>
  );
}
