/** Renders HTML that was already sanitized by `sanitize()` in lib/normalize.js. */
export default function RichText({ html, lang, className = "" }) {
  if (!html) return null;
  return (
    <div
      lang={lang}
      className={`space-y-3 leading-5 [&_a]:underline [&_li]:ml-5 [&_li]:list-disc ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
