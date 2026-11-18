/** Chinese line followed by the English line; either may be missing. */
export default function Bilingual({ value, as: Tag = "span", className = "", enClassName = "" }) {
  if (!value?.zh && !value?.en) return null;
  return (
    <Tag className={className}>
      {value.zh ? <span className="block">{value.zh}</span> : null}
      {value.en ? (
        <span lang="en" className={`block ${enClassName}`}>
          {value.en}
        </span>
      ) : null}
    </Tag>
  );
}
