import BottomBar from "@/components/shell/BottomBar";
import SiteHeader from "@/components/shell/SiteHeader";
import { getUpcomingEvents } from "@/lib/graphql/queries/events";
import { getYears } from "@/lib/graphql/queries/labs";

/**
 * Page frame: optional fixed YEAR CREATORS header, framed content, fixed bottom bar.
 * `fill` locks the content area to the viewport (home page column scrolling).
 */
export default async function SiteShell({
  year,
  header = true,
  showYear = true,
  fill = false,
  slot = null,
  active = null,
  children,
}) {
  const years = await getYears();
  const lab = years.find((y) => y.year === year);
  const upcoming = lab ? await getUpcomingEvents(lab.labId) : [];

  return (
    <>
      {header ? <SiteHeader year={year} showYear={showYear} /> : null}
      <div
        className={
          fill
            ? "mx-auto flex h-dvh w-full flex-col overflow-hidden pt-(--header-height) pb-(--bar-height)"
            : `mx-auto flex min-h-dvh w-full flex-col pb-(--bar-height) ${
                header ? "pt-(--header-height)" : "pt-10"
              }`
        }
      >
        {fill ? <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div> : children}
      </div>
      <BottomBar year={year} years={years} upcoming={upcoming} slot={slot} active={active} />
    </>
  );
}
