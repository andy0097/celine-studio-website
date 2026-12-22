/** Schema markup for search engines. `<` is escaped so no text in it can close the script. */
export default function JsonLd({ data }: { data: object[] }) {
  if (!data.length) return null;
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
