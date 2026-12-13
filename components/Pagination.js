import Link from "next/link";

/**
 * Page controls. `hrefFor` renders links; `onChange` renders buttons that stay on the page.
 */
export default function Pagination({ page, pageCount, hrefFor, onChange }) {
  if (pageCount <= 1) return null;

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  const control = (target, { label, current = false, children }) => {
    const className = `px-1 ${current ? "font-semibold underline underline-offset-4" : "hover:opacity-60"}`;
    if (!target) return <span aria-hidden className="px-1 opacity-30">{children}</span>;
    if (onChange) {
      return (
        <button type="button" aria-label={label} aria-current={current ? "page" : undefined} onClick={() => onChange(target)} className={className}>
          {children}
        </button>
      );
    }
    return (
      <Link href={hrefFor(target)} aria-label={label} aria-current={current ? "page" : undefined} className={className}>
        {children}
      </Link>
    );
  };

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-4 pt-6 text-sm tabular-nums">
      {control(page > 1 ? page - 1 : null, { label: "Previous page", children: "←" })}
      {pages.map((p) => (
        <span key={p} className="contents">
          {control(p, { current: p === page, children: p })}
        </span>
      ))}
      {control(page < pageCount ? page + 1 : null, { label: "Next page", children: "→" })}
    </nav>
  );
}
