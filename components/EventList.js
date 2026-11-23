import Bilingual from "@/components/Bilingual";
import RichText from "@/components/RichText";

export default function EventList({ events, showDescription = false }) {
  if (!events.length) return <p className="text-zinc-500">No events.</p>;

  return (
    <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
      {events.map((e) => (
        <li key={e.id} className="flex flex-col gap-3 py-3">
          <div className="grid gap-2 text-sm sm:grid-cols-[4rem_1fr_12rem_1fr]">
            <p className="text-xs text-zinc-500">{e.type?.zh ?? e.type?.en}</p>
            {e.url ? (
              <a href={e.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                <Bilingual value={e.name} enClassName="text-zinc-600" />
              </a>
            ) : (
              <Bilingual value={e.name} enClassName="text-zinc-600" />
            )}
            <p className="tabular-nums">
              {e.schedule?.date}
              <span className="block">{e.schedule?.time}</span>
            </p>
            <p>{e.location ? `地點｜${e.location.zh ?? e.location.en}` : null}</p>
          </div>
          {showDescription ? <RichText html={e.description.zh ?? e.description.en} className="text-sm" /> : null}
        </li>
      ))}
    </ul>
  );
}
