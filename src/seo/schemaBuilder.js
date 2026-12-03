const absoluteUrl = (path, siteUrl) => new URL(path || "/", `${siteUrl.replace(/\/$/, "")}/`).toString();

function cleanSchemaText(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function schemaImageUrl(path, siteUrl, apiBase = "") {
  if (!path) return "";
  const value = String(path).trim();
  if (/^https?:\/\//i.test(value)) return value;
  const normalizedPath = value.startsWith("/") ? value : `/${value}`;
  const base = normalizedPath.startsWith("/uploads/") && apiBase
    ? apiBase.replace(/\/$/, "")
    : siteUrl.replace(/\/$/, "");
  return `${base}${normalizedPath}`;
}

function schemaDate(value) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function schemaOrganization(site) {
  const siteUrl = site.url.replace(/\/$/, "");
  return {
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: site.name,
    url: `${siteUrl}/`,
    ...(site.logo ? { logo: { "@type": "ImageObject", url: absoluteUrl(site.logo, siteUrl) } } : {}),
    ...(site.ogImage ? { image: absoluteUrl(site.ogImage, siteUrl) } : {}),
    ...(site.description ? { description: site.description } : {}),
  };
}

function schemaLanguage(site) {
  return String(site.locale || "en-IN").replace(/_/g, "-");
}

/** Build the structured-data graph for a database-backed blog article. */
export function buildBlogSchema(blog = {}, canonicalUrl, options = {}) {
  const site = options.site;
  if (!site?.url || !cleanSchemaText(blog.title)) return null;

  const siteUrl = site.url.replace(/\/$/, "");
  const pageUrl = canonicalUrl || absoluteUrl(`/blogs/${encodeURIComponent(blog.slug || "")}`, siteUrl);
  const organizationId = `${siteUrl}/#organization`;
  const websiteId = `${siteUrl}/#website`;
  const webpageId = `${pageUrl}#webpage`;
  const blogPostingId = `${pageUrl}#blogposting`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const image = schemaImageUrl(blog.featured_image, siteUrl, options.apiBase);
  const description = cleanSchemaText(blog.meta_description || blog.excerpt);
  const published = schemaDate(blog.published_at || blog.created_at);
  const modified = schemaDate(blog.updated_at || blog.published_at || blog.created_at);
  const authorName = cleanSchemaText(blog.author_name || site.name);
  const tags = Array.isArray(blog.tags) ? blog.tags.map(cleanSchemaText).filter(Boolean) : [];

  const organization = schemaOrganization(site);
  const graph = [
    organization,
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: `${siteUrl}/`,
      name: site.name,
      publisher: { "@id": organizationId },
      inLanguage: schemaLanguage(site),
    },
    {
      "@type": "WebPage",
      "@id": webpageId,
      url: pageUrl,
      name: cleanSchemaText(blog.meta_title || blog.title),
      ...(description ? { description } : {}),
      isPartOf: { "@id": websiteId },
      breadcrumb: { "@id": breadcrumbId },
      mainEntity: { "@id": blogPostingId },
      inLanguage: schemaLanguage(site),
    },
    {
      "@type": "BlogPosting",
      "@id": blogPostingId,
      headline: cleanSchemaText(blog.title),
      ...(description ? { description } : {}),
      ...(image ? { image: [image] } : {}),
      ...(published ? { datePublished: published } : {}),
      ...(modified ? { dateModified: modified } : {}),
      author: { "@type": "Person", name: authorName },
      publisher: { "@id": organizationId },
      mainEntityOfPage: { "@id": webpageId },
      ...(cleanSchemaText(blog.category) ? { articleSection: cleanSchemaText(blog.category) } : {}),
      ...(tags.length ? { keywords: tags.join(", ") } : {}),
      inLanguage: schemaLanguage(site),
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Blogs", item: `${siteUrl}/blogs` },
        { "@type": "ListItem", position: 3, name: cleanSchemaText(blog.title), item: pageUrl },
      ],
    },
  ];

  return { "@context": "https://schema.org", "@graph": graph };
}
