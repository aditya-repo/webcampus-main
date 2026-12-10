type StructuredDataProps = {
  data: Record<string, unknown>;
};

/** Injects JSON-LD for rich results (Organization, BreadcrumbList, Article, etc.). */
export function StructuredData({ data }: StructuredDataProps) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
