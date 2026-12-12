/** Small bilingual heading such as "團隊 CREATORS". */
export default function SectionLabel({ zh, en, as: Tag = "p", className = "" }) {
  return (
    <Tag className={`text-label font-semibold ${className}`}>
      {zh} <span lang="en">{en}</span>
    </Tag>
  );
}
