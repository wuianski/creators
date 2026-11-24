import BottomBar from "@/components/shell/BottomBar";
import SiteHeader from "@/components/shell/SiteHeader";
import { getUpcomingEvents } from "@/lib/graphql/queries/events";
import { getMenuYears, getYears } from "@/lib/graphql/queries/labs";

/**
 * Page frame: optional fixed YEAR CREATORS header, framed content, fixed bottom bar.
 * `fill` locks the content area to the viewport (home page column scrolling).
 */
export default async function SiteShell({
  year,
  header = true,
  fill = false,
  slot = null,
  active = null,
  children,
}) {
  const [menuYears, years] = await Promise.all([getMenuYears(), getYears()]);
  const lab = years.find((y) => y.year === year);
  const upcoming = lab ? await getUpcomingEvents(lab.labId) : [];

  return (
    <>
      {header ? <SiteHeader year={year} /> : null}
      <div
        className={
          fill
            ? "mx-auto flex h-dvh w-full max-w-[1440px] flex-col overflow-hidden border-x border-ink pt-(--header-height) pb-(--bar-height)"
            : `mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col border-x border-ink pb-(--bar-height) ${
                header ? "pt-(--header-height)" : "pt-10"
              }`
        }
      >
        {fill ? <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div> : children}
      </div>
      <BottomBar year={year} years={menuYears} upcoming={upcoming} slot={slot} active={active} />
    </>
  );
}
