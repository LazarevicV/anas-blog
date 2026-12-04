/**
 * Strukturisani podaci (JSON-LD). `<` se escapuje (<) da string iz baze
 * ne bi mogao da zatvori <script> tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
