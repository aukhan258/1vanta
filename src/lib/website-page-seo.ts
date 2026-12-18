export type PageSeoFields = {
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string;
  featuredImage: string;
  content: string;
  canonicalUrl: string;
  indexable: boolean;
  openGraphTitle: string;
  openGraphDescription: string;
  openGraphImage: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  schemaMarkup: string;
};

export type PageSeoTier = "poor" | "partial" | "good" | "strong";

export type PageSeoCheck = {
  number: number;
  label: string;
  category: string;
  focusId: string;
  score: number;
  tier: PageSeoTier;
};

export type StructuredPageContentField = {
  path: Array<string | number>;
  key: "heading" | "body";
  label: string;
  value: string;
};

const stopWords = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in",
  "is", "it", "of", "on", "or", "the", "to", "with",
]);

function plainText(value: string) {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function includesKeyword(value: string, keyword: string) {
  return Boolean(keyword.trim()) &&
    plainText(value).toLocaleLowerCase().includes(keyword.trim().toLocaleLowerCase());
}

function hasValue(value: string) {
  return value.trim().length > 0;
}

function score(value: number): PageSeoTier {
  if (value >= 85) return "strong";
  if (value >= 65) return "good";
  if (value >= 40) return "partial";
  return "poor";
}

export function getSeoReadableContent(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return value;
    const textParts: string[] = [];
    const contentKeys = new Set([
      "buttonText",
      "imageAlt",
      "items",
      "html",
    ]);
    function collect(node: unknown, key = "") {
      if (typeof node === "string") {
        if (contentKeys.has(key) && node.trim()) textParts.push(node);
        return;
      }
      if (Array.isArray(node)) {
        node.forEach((item) => collect(item, key));
        return;
      }
      if (node && typeof node === "object") {
        const record = node as Record<string, unknown>;
        if (typeof record.heading === "string" && record.heading.trim()) {
          const tag = typeof record.tag === "string" && /^h[1-6]$/i.test(record.tag)
            ? record.tag.toLowerCase()
            : "h2";
          textParts.push(`<${tag}>${record.heading}</${tag}>`);
        }
        if (typeof record.body === "string" && record.body.trim()) {
          textParts.push(`<p>${record.body}</p>`);
        }
        if (typeof record.imageUrl === "string" && record.imageUrl.trim()) {
          const alt = typeof record.imageAlt === "string" ? record.imageAlt : "";
          textParts.push(`<img src="${record.imageUrl}" alt="${alt}">`);
        }
        if (
          typeof record.buttonText === "string" &&
          record.buttonText.trim() &&
          typeof record.buttonUrl === "string" &&
          record.buttonUrl.trim()
        ) {
          textParts.push(`<a href="${record.buttonUrl}">${record.buttonText}</a>`);
        }
        Object.entries(record).forEach(([childKey, child]) => {
          if (childKey !== "heading" && childKey !== "body" &&
            childKey !== "imageUrl" && childKey !== "buttonUrl") {
            collect(child, childKey);
          }
        });
      }
    }
    collect(parsed);
    return textParts.join("\n\n");
  } catch {
    return value;
  }
}

export function getStructuredPageContentFields(content: string): StructuredPageContentField[] {
  try {
    const root: unknown = JSON.parse(content);
    if (!root || typeof root !== "object") return [];
    const fields: StructuredPageContentField[] = [];
    function collect(node: unknown, path: Array<string | number>) {
      if (Array.isArray(node)) {
        node.forEach((item, index) => collect(item, [...path, index]));
        return;
      }
      if (!node || typeof node !== "object") return;
      const record = node as Record<string, unknown>;
      for (const key of ["heading", "body"] as const) {
        const value = record[key];
        if (typeof value === "string") {
          fields.push({
            path,
            key,
            label: `${key === "heading" ? "Heading" : "Content"} ${fields.filter((field) => field.key === key).length + 1}`,
            value,
          });
        }
      }
      Object.entries(record).forEach(([key, child]) => {
        if (key !== "heading" && key !== "body") collect(child, [...path, key]);
      });
    }
    collect(root, []);
    return fields;
  } catch {
    return [];
  }
}

export function updateStructuredPageContentField(
  content: string,
  path: Array<string | number>,
  key: "heading" | "body",
  value: string,
) {
  const root: unknown = JSON.parse(content);
  function replace(node: unknown, segments: Array<string | number>, index: number): unknown {
    if (index === segments.length) {
      if (!node || typeof node !== "object" || Array.isArray(node)) {
        throw new Error("The page content field could not be updated.");
      }
      return { ...(node as Record<string, unknown>), [key]: value };
    }
    const segment = segments[index];
    if (Array.isArray(node) && typeof segment === "number") {
      return node.map((item, itemIndex) =>
        itemIndex === segment ? replace(item, segments, index + 1) : item,
      );
    }
    if (node && typeof node === "object" && !Array.isArray(node) && typeof segment === "string") {
      const record = node as Record<string, unknown>;
      if (!(segment in record)) throw new Error("The page content field could not be updated.");
      return {
        ...record,
        [segment]: replace(record[segment], segments, index + 1),
      };
    }
    throw new Error("The page content field could not be updated.");
  }
  return JSON.stringify(replace(root, path, 0));
}

export function getPageSeoChecks(fields: PageSeoFields): PageSeoCheck[] {
  const contentText = plainText(fields.content);
  const words = contentText.match(/\b[\p{L}\p{N}'-]+\b/gu) ?? [];
  const keyword = fields.primaryKeyword.trim();
  const secondary = fields.secondaryKeywords
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const slugWords = fields.slug.toLocaleLowerCase().split("-").filter(Boolean);
  const titleWords = fields.title.toLocaleLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const generatedSlug = fields.title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const h1Count = (fields.content.match(/<h1\b/gi) ?? []).length +
    (fields.content.match(/^#\s+/gm) ?? []).length + (fields.title.trim() ? 1 : 0);
  const headings = [
    ...Array.from(fields.content.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi), (match) => ({
      level: Number(match[1]),
      text: plainText(match[2]),
    })),
    ...Array.from(fields.content.matchAll(/^(#{1,6})\s+(.+)$/gm), (match) => ({
      level: match[1].length,
      text: match[2].trim(),
    })),
  ];
  const internalLinks = Array.from(
    fields.content.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi),
    (match) => ({ url: match[1], anchor: plainText(match[2]) }),
  ).filter((link) => link.url.startsWith("/") || link.url.startsWith("#"));
  const externalLinks = Array.from(
    fields.content.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi),
    (match) => ({ url: match[1], anchor: plainText(match[2]), tag: match[0] }),
  ).filter((link) => /^https?:\/\//i.test(link.url));
  externalLinks.push(
    ...Array.from(fields.content.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/gi), (match) => ({
      url: match[2],
      anchor: match[1],
      tag: match[0],
    })),
  );
  internalLinks.push(
    ...Array.from(fields.content.matchAll(/\[([^\]]+)\]\((\/[^)]+)\)/g), (match) => ({
      url: match[2],
      anchor: match[1],
    })),
  );
  const images = [
    ...Array.from(fields.content.matchAll(/<img\b[^>]*>/gi), (match) => match[0]),
    ...Array.from(fields.content.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g), (match) =>
      `<img src="${match[2]}" alt="${match[1]}">`,
    ),
  ];
  const imageAltCount = images.filter((image) => /\balt=["'][^"']+["']/i.test(image)).length;
  const imageNames = images.map((image) => image.match(/\bsrc=["']([^"']+)["']/i)?.[1] ?? "");
  const hasCallToAction = /\b(book|buy|contact|get|join|learn|order|read|request|shop|start|try|visit)\b/i
    .test(fields.metaDescription);
  const relatedTermsUsed = secondary.filter((term) => includesKeyword(fields.content, term)).length;
  const intro = contentText.slice(0, 400);
  const hasGenericAnchors = internalLinks.some((link) =>
    /^(click here|here|read more|learn more)$/i.test(link.anchor),
  );
  const schemaQuality = (() => {
    try {
      const parsed: unknown = JSON.parse(fields.schemaMarkup);
      if (!parsed || typeof parsed !== "object") return 0;
      const schema = JSON.stringify(parsed).toLocaleLowerCase();
      const hasContextAndType = schema.includes('"@context"') && schema.includes('"@type"');
      if (!hasContextAndType) return 40;
      return keyword && schema.includes(keyword.toLocaleLowerCase()) ? 100 : 75;
    } catch {
      return 0;
    }
  })();
  const validCanonicalUrl = (() => {
    try {
      return new URL(fields.canonicalUrl).protocol.startsWith("http");
    } catch {
      return false;
    }
  })();
  const headingSequence = [
    ...(fields.title.trim() ? [{ level: 1, text: fields.title }] : []),
    ...headings,
  ];
  const hasHeadingHierarchy = headingSequence.every((heading, index) =>
    index === 0 || heading.level <= headingSequence[index - 1].level + 1,
  );
  const density = keyword && contentText.length
    ? (contentText.toLocaleLowerCase().split(keyword.toLocaleLowerCase()).length - 1) /
      Math.max(words.length, 1)
    : 0;
  const slugReadable = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.slug);
  const matchingSlugWords = titleWords.filter((word) => slugWords.includes(word)).length;
  const noGenericImageNames = imageNames.length > 0 && imageNames.every((name) =>
    !/(img|image|dsc|dji|pxl|screenshot)[-_ ]?\d*/i.test(name.split("/").pop() ?? ""),
  );
  const resolvedOpenGraphImage = fields.openGraphImage || fields.featuredImage;
  const resolvedTwitterImage = fields.twitterImage || resolvedOpenGraphImage;
  const descriptionSummarizes = fields.metaDescription.trim().length > 0 &&
    contentText.length > 0 &&
    fields.metaDescription.trim().split(/\s+/).some((word) =>
      contentText.toLocaleLowerCase().includes(word.toLocaleLowerCase()),
    );

  const entries: Array<Omit<PageSeoCheck, "number" | "tier"> & { score: number }> = [
    { category: "URL & Slug Optimization", label: "Slug auto-generated from the page title", focusId: "page-slug", score: fields.slug === generatedSlug ? 100 : matchingSlugWords > 0 ? 70 : 25 },
    { category: "URL & Slug Optimization", label: "Readable slug without random IDs", focusId: "page-slug", score: slugReadable && !/\b[a-f0-9]{8,}\b/i.test(fields.slug) ? 100 : 15 },
    { category: "URL & Slug Optimization", label: "Primary keyword is in the slug", focusId: "primary-keyword", score: includesKeyword(fields.slug.replace(/-/g, " "), keyword) ? 100 : 15 },
    { category: "URL & Slug Optimization", label: "Slug length is concise", focusId: "page-slug", score: fields.slug.length >= 8 && fields.slug.length <= 60 ? 100 : fields.slug.length <= 75 ? 60 : 20 },
    { category: "URL & Slug Optimization", label: "No stop words or unnecessary symbols", focusId: "page-slug", score: slugReadable && !slugWords.some((word) => stopWords.has(word)) ? 100 : 45 },
    { category: "Meta Title Optimization", label: "Meta title is present", focusId: "meta-title", score: hasValue(fields.metaTitle) ? 100 : 0 },
    { category: "Meta Title Optimization", label: "Meta title is 50–60 characters", focusId: "meta-title", score: fields.metaTitle.length >= 50 && fields.metaTitle.length <= 60 ? 100 : fields.metaTitle.length > 0 && fields.metaTitle.length >= 40 && fields.metaTitle.length <= 70 ? 70 : fields.metaTitle.length ? 35 : 0 },
    { category: "Meta Title Optimization", label: "Primary keyword is in the meta title", focusId: "meta-title", score: includesKeyword(fields.metaTitle, keyword) ? 100 : 10 },
    { category: "Meta Title Optimization", label: "Primary keyword appears near the start", focusId: "meta-title", score: keyword && fields.metaTitle.toLocaleLowerCase().indexOf(keyword.toLocaleLowerCase()) >= 0 && fields.metaTitle.toLocaleLowerCase().indexOf(keyword.toLocaleLowerCase()) <= 15 ? 100 : 30 },
    { category: "Meta Title Optimization", label: "Title reads naturally without keyword stuffing", focusId: "meta-title", score: fields.metaTitle.trim().length > 0 && (keyword ? (fields.metaTitle.toLocaleLowerCase().split(keyword.toLocaleLowerCase()).length - 1) <= 2 : true) ? 85 : 35 },
    { category: "Meta Description Optimization", label: "Meta description is present", focusId: "meta-description", score: hasValue(fields.metaDescription) ? 100 : 0 },
    { category: "Meta Description Optimization", label: "Meta description is 140–160 characters", focusId: "meta-description", score: fields.metaDescription.length >= 140 && fields.metaDescription.length <= 160 ? 100 : fields.metaDescription.length >= 120 && fields.metaDescription.length <= 180 ? 70 : fields.metaDescription.length ? 35 : 0 },
    { category: "Meta Description Optimization", label: "Primary keyword is in the description", focusId: "meta-description", score: includesKeyword(fields.metaDescription, keyword) ? 100 : 10 },
    { category: "Meta Description Optimization", label: "Description reflects page content", focusId: "page-content", score: descriptionSummarizes ? 85 : fields.metaDescription && contentText ? 45 : 0 },
    { category: "Meta Description Optimization", label: "Description includes a value or call to action", focusId: "meta-description", score: hasCallToAction ? 100 : fields.metaDescription ? 55 : 0 },
    { category: "Headings Structure (H1–H6)", label: "Only one H1 exists", focusId: "page-title", score: h1Count === 1 ? 100 : h1Count === 0 ? 10 : 30 },
    { category: "Headings Structure (H1–H6)", label: "Primary keyword appears in the H1", focusId: "page-title", score: includesKeyword(fields.title, keyword) ? 100 : 10 },
    { category: "Headings Structure (H1–H6)", label: "H1 aligns with the meta title", focusId: "page-title", score: fields.title && fields.metaTitle && (includesKeyword(fields.title, keyword) || includesKeyword(fields.metaTitle, fields.title)) ? 85 : 35 },
    { category: "Headings Structure (H1–H6)", label: "Heading levels follow a logical hierarchy", focusId: "page-content", score: hasHeadingHierarchy && headings.length > 0 ? 100 : headings.length ? 45 : 35 },
    { category: "Headings Structure (H1–H6)", label: "Subheadings use secondary keywords", focusId: "page-content", score: secondary.length && headings.some((heading) => secondary.some((term) => includesKeyword(heading.text, term))) ? 100 : headings.length ? 50 : 25 },
    { category: "Content Quality & Keyword Usage", label: "Content has sufficient depth (300+ words)", focusId: "page-content", score: words.length >= 600 ? 100 : words.length >= 300 ? 80 : words.length >= 150 ? 50 : words.length ? 25 : 0 },
    { category: "Content Quality & Keyword Usage", label: "Primary keyword appears in the introduction", focusId: "page-content", score: includesKeyword(intro, keyword) ? 100 : 10 },
    { category: "Content Quality & Keyword Usage", label: "Primary keyword density stays balanced", focusId: "page-content", score: density >= 0.005 && density <= 0.025 ? 100 : density > 0 && density <= 0.04 ? 60 : 20 },
    { category: "Content Quality & Keyword Usage", label: "Related terms appear naturally", focusId: "secondary-keywords", score: relatedTermsUsed >= 2 ? 100 : relatedTermsUsed === 1 ? 70 : secondary.length ? 25 : 10 },
    { category: "Content Quality & Keyword Usage", label: "Content is substantial and distinctive", focusId: "page-content", score: words.length >= 300 ? 75 : words.length >= 100 ? 45 : 10 },
    { category: "Content Quality & Keyword Usage", label: "Content is scannable with paragraphs or sections", focusId: "page-content", score: (fields.content.match(/<\/p>|<\/h[2-6]>|^#{2,6}\s/gm) ?? []).length >= 2 ? 100 : contentText.length > 0 && contentText.length < 500 ? 70 : 25 },
    { category: "Internal Linking", label: "Relevant internal links are present", focusId: "page-content", score: internalLinks.length > 0 ? 100 : 0 },
    { category: "Internal Linking", label: "Internal link count is balanced", focusId: "page-content", score: internalLinks.length >= 2 && internalLinks.length <= 10 ? 100 : internalLinks.length === 1 || internalLinks.length <= 15 ? 65 : internalLinks.length ? 35 : 0 },
    { category: "Internal Linking", label: "Internal anchors are descriptive", focusId: "page-content", score: internalLinks.length && !hasGenericAnchors ? 100 : internalLinks.length ? 25 : 0 },
    { category: "Internal Linking", label: "Internal links use a local path", focusId: "page-content", score: internalLinks.length && internalLinks.every((link) => link.url.startsWith("/") || link.url.startsWith("#")) ? 90 : 15 },
    { category: "Internal Linking", label: "Page has internal discovery links", focusId: "page-content", score: internalLinks.length > 0 ? 70 : 15 },
    { category: "External Linking", label: "Relevant authoritative external references are included where useful", focusId: "page-content", score: externalLinks.length > 0 ? 75 : 55 },
    { category: "External Linking", label: "External links use secure, trusted URLs", focusId: "page-content", score: externalLinks.length && externalLinks.every((link) => link.url.startsWith("https://")) ? 100 : externalLinks.length ? 45 : 25 },
    { category: "External Linking", label: "External link anchors are descriptive", focusId: "page-content", score: externalLinks.length && externalLinks.every((link) => link.anchor.length > 2 && !/^(click here|here)$/i.test(link.anchor)) ? 100 : externalLinks.length ? 35 : 25 },
    { category: "External Linking", label: "External links have appropriate rel attributes", focusId: "page-content", score: externalLinks.length && externalLinks.every((link) => /\brel=["'][^"']+["']/i.test(link.tag)) ? 100 : externalLinks.length ? 45 : 25 },
    { category: "External Linking", label: "External links are not obviously malformed", focusId: "page-content", score: externalLinks.length && externalLinks.every((link) => {
      try { return new URL(link.url).hostname.includes("."); } catch { return false; }
    }) ? 90 : externalLinks.length ? 20 : 25 },
    { category: "Images & Media Optimization", label: "Page images include alt text", focusId: "page-content", score: images.length && imageAltCount === images.length ? 100 : images.length ? 35 : 25 },
    { category: "Images & Media Optimization", label: "Image alt text is concise", focusId: "page-content", score: images.length && imageAltCount === images.length && images.every((image) => {
      const alt = image.match(/\balt=["']([^"']*)["']/i)?.[1] ?? "";
      return alt.length >= 5 && alt.length <= 125;
    }) ? 100 : images.length ? 35 : 25 },
    { category: "Images & Media Optimization", label: "Alt text describes the image", focusId: "page-content", score: images.length && imageAltCount === images.length && !images.some((image) => /image of|picture of|photo of/i.test(image)) ? 85 : images.length ? 35 : 25 },
    { category: "Images & Media Optimization", label: "Image filenames are descriptive", focusId: "page-content", score: noGenericImageNames ? 85 : images.length ? 30 : 25 },
    { category: "Images & Media Optimization", label: "Image formats and compression are web-friendly", focusId: "page-content", score: imageNames.some((name) => /\.(webp|avif|svg)$/i.test(name)) ? 85 : images.length ? 45 : 25 },
    { category: "Page-Level Indexability, Canonical & Social Metadata", label: "Indexability is intentionally configured", focusId: "indexability", score: 100 },
    { category: "Page-Level Indexability, Canonical & Social Metadata", label: "Canonical URL is defined and valid", focusId: "canonical-url", score: validCanonicalUrl ? 100 : hasValue(fields.canonicalUrl) ? 35 : 10 },
    { category: "Page-Level Indexability, Canonical & Social Metadata", label: "Open Graph title, description and image are set", focusId: "open-graph-title", score: [fields.openGraphTitle, fields.openGraphDescription, resolvedOpenGraphImage].filter(hasValue).length === 3 ? 100 : [fields.openGraphTitle, fields.openGraphDescription, resolvedOpenGraphImage].filter(hasValue).length * 30 },
    { category: "Page-Level Indexability, Canonical & Social Metadata", label: "Social / Twitter card metadata is set", focusId: "twitter-title", score: [fields.twitterTitle, fields.twitterDescription, resolvedTwitterImage].filter(hasValue).length === 3 ? 100 : [fields.twitterTitle, fields.twitterDescription, resolvedTwitterImage].filter(hasValue).length * 30 },
    { category: "Page-Level Indexability, Canonical & Social Metadata", label: "Page schema is valid and topic-relevant JSON-LD", focusId: "schema-markup", score: schemaQuality || (hasValue(fields.schemaMarkup) ? 20 : 10) },
  ];

  return entries.map((entry, index) => ({
    ...entry,
    number: index + 1,
    tier: score(entry.score),
  }));
}

export function fieldMatchScore(fields: PageSeoFields, field: "metaTitle" | "metaDescription" | "content") {
  if (field === "metaTitle") {
    return Math.round(
      (Number(hasValue(fields.metaTitle)) * 30) +
      (Number(fields.metaTitle.length >= 50 && fields.metaTitle.length <= 60) * 30) +
      (Number(includesKeyword(fields.metaTitle, fields.primaryKeyword)) * 25) +
      (Number(fields.metaTitle.trim().split(/\s+/).length >= 5 && fields.metaTitle.length <= 70) * 15),
    );
  }
  if (field === "metaDescription") {
    return Math.round(
      (Number(hasValue(fields.metaDescription)) * 25) +
      (Number(fields.metaDescription.length >= 140 && fields.metaDescription.length <= 160) * 25) +
      (Number(includesKeyword(fields.metaDescription, fields.primaryKeyword)) * 25) +
      (Number(/\b(book|buy|contact|get|join|learn|order|request|shop|start|try|visit)\b/i.test(fields.metaDescription)) * 15) +
      (Number(plainText(fields.content).length > 0) * 10),
    );
  }
  const wordCount = (plainText(fields.content).match(/\b[\p{L}\p{N}'-]+\b/gu) ?? []).length;
  return Math.min(100, Math.round(
    (Number(wordCount >= 300) * 35) +
    (Number(includesKeyword(plainText(fields.content).slice(0, 400), fields.primaryKeyword)) * 30) +
    (Number((fields.content.match(/<\/p>|<\/h[2-6]>|^#{2,6}\s/gm) ?? []).length >= 2) * 20) +
    (Number(fields.content.length > 0) * 15),
  ));
}
