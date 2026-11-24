import BottomBar from "@/components/shell/BottomBar";
import SiteHeader from "@/components/shell/SiteHeader";
import { getUpcomingEvents } from "@/lib/graphql/queries/events";
import { getMenuYears, getYears } from "@/lib/graphql/queries/labs";

/**
 * Page frame shared by every page: optional fixed YEAR CREATORS header, framed content,
 * and the fixed bottom bar. `slot` fills the bar's middle cell (desktop only).
 */
export default async function SiteShell({ year, header = true, slot = null, active = null, children }) {
  const [menuYears, years] = await Promise.all([getMenuYears(), getYears()]);
  const lab = years.find((y) => y.year === year);
  const upcoming = lab ? await getUpcomingEvents(lab.labId) : [];

  return (
    <>
      {header ? <SiteHeader year={year} /> : null}
      <div
        className={`mx-auto flex w-full max-w-[1440px] flex-col border-x border-ink pb-(--bar-height) ${
          header ? "min-h-dvh pt-(--header-height)" : "min-h-dvh pt-10"
        }`}
      >
        {children}
      </div>
      <BottomBar year={year} years={menuYears} upcoming={upcoming} slot={slot} active={active} />
    </>
  );
}
