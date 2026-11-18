import Bilingual from "@/components/Bilingual";

export default function EventList({ events }) {
  if (!events.length) return <p className="text-zinc-500">No events.</p>;

  return (
    <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
      {events.map((e) => (
        <li key={e.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-6">
          <p className="w-56 shrink-0 text-sm tabular-nums text-zinc-600">
            {e.start}
            {e.end && e.end !== e.start ? <span className="block">– {e.end}</span> : null}
          </p>
          <div className="flex flex-col gap-1">
            {e.url ? (
              <a href={e.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                <Bilingual value={e.name} enClassName="text-zinc-600" />
              </a>
            ) : (
              <Bilingual value={e.name} enClassName="text-zinc-600" />
            )}
            <p className="text-xs text-zinc-500">
              {[...e.types.map((t) => t.zh ?? t.en), e.location?.zh ?? e.location?.en]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
