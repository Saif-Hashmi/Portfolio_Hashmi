/**
 * SEO — JSON-LD <script> tag. Renders one structured-data object (built in
 * src/lib/structured-data.ts) into the page HTML for Google. Invisible on the page.
 */
import type { JsonLdObject } from "@/lib/structured-data";

/**
 * JsonLd
 * @param data - the schema.org object to embed
 */
export function JsonLd({ data }: { data: JsonLdObject }) {
  // Escape "<" so text in the data can never close the <script> tag early.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
