import Link from "next/link";

/** Page links; `hrefFor(n)` builds the URL of page n. */
export default function Pagination({ page, pageCount, hrefFor }) {
  if (pageCount <= 1) return null;

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  const arrow = (label, symbol, target) =>
    target ? (
      <Link href={hrefFor(target)} aria-label={label} className="px-1 hover:opacity-60">
        {symbol}
      </Link>
    ) : (
      <span aria-hidden className="px-1 opacity-30">
        {symbol}
      </span>
    );

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-4 pt-6 text-sm tabular-nums">
      {arrow("Previous page", "←", page > 1 ? page - 1 : null)}
      {pages.map((p) => (
        <Link
          key={p}
          href={hrefFor(p)}
          aria-current={p === page ? "page" : undefined}
          className={`px-1 ${p === page ? "font-semibold underline underline-offset-4" : "hover:opacity-60"}`}
        >
          {p}
        </Link>
      ))}
      {arrow("Next page", "→", page < pageCount ? page + 1 : null)}
    </nav>
  );
}
