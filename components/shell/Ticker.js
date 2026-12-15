import Link from "next/link";

const MIN_ITEMS = 6;

function eventText(e) {
  return [e.schedule?.date, e.name.zh || e.name.en].filter(Boolean).join(" ");
}

/**
 * 近期活動 marquee for the bottom bar; renders nothing when there are no events.
 * Two copies of the row loop seamlessly; motion stops for reduced-motion users.
 */
export default function Ticker({ year, events }) {
  if (!events.length) return null;

  const base = events.map((e) => ({ id: e.id, text: eventText(e) }));
  const items = Array.from({ length: Math.ceil(MIN_ITEMS / base.length) }, (_, i) =>
    base.map((item) => ({ ...item, key: `${i}-${item.id}` })),
  ).flat();

  const row = (copy) => (
    <ul aria-hidden={copy || undefined} className="flex shrink-0 items-center">
      {items.map((item, i) => {
        // Repeats exist only to fill the marquee; only the first copy of each event is tabbable.
        const focusable = !copy && i < base.length;
        return (
          <li key={item.key} aria-hidden={!focusable || undefined} className="flex items-center whitespace-nowrap">
            <Link
              href={`/${year}/events?event=${encodeURIComponent(item.id)}`}
              tabIndex={focusable ? undefined : -1}
              className="px-[0.45em] hover:opacity-60"
            >
              {item.text}
            </Link>
            <span aria-hidden className="h-[0.8em] w-px bg-ink" />
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="site-ticker group flex h-full w-full items-center overflow-hidden text-bar tracking-[-0.1em]">
      <span className="sr-only">近期活動 Upcoming events: </span>
      <span className="flex w-max animate-ticker group-hover:[animation-play-state:paused] group-focus-visible:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </span>
    </div>
  );
}
