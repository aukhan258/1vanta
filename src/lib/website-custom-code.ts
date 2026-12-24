import {
  defaultWebsiteSinglePostTemplate,
  getWebsiteDesign,
  updateWebsiteDesign,
  type WebsiteDesign,
  type WebsiteHeaderOverrides,
} from "@/lib/auth-api";

export type WebsiteCustomCodeKey =
  | "search-console"
  | "gtm-head"
  | "gtm-body"
  | "ga4"
  | "meta-pixel"
  | "clarity"
  | "pinterest"
  | "custom-html"
  | "custom-css"
  | "custom-javascript";

export type WebsiteCustomCodeLocation = "head" | "body-start" | "body-end";
export type WebsiteCustomCodeSource = "manual" | "automatic";
export type WebsiteCustomCodeStatus =
  | "not-installed"
  | "pending"
  | "installed"
  | "verified"
  | "failed";

export type WebsiteCustomCodeEntry = {
  key: WebsiteCustomCodeKey;
  value: string;
  location: WebsiteCustomCodeLocation;
  source: WebsiteCustomCodeSource;
  websiteId: string;
  status: WebsiteCustomCodeStatus;
};

export const websiteCustomCodeFields: Array<{
  key: WebsiteCustomCodeKey;
  label: string;
  description: string;
  placeholder: string;
  defaultLocation: WebsiteCustomCodeLocation;
  multiline?: boolean;
  integration?: boolean;
}> = [
  {
    key: "search-console",
    label: "Google Search Console verification meta tag",
    description: "Paste the exact google-site-verification meta tag provided by Google.",
    placeholder: '<meta name="google-site-verification" content="..." />',
    defaultLocation: "head",
    multiline: true,
    integration: true,
  },
  {
    key: "gtm-head",
    label: "Google Tag Manager head script",
    description: "Enter the GTM container ID or its standard head snippet.",
    placeholder: "GTM-ABC1234",
    defaultLocation: "head",
    multiline: true,
    integration: true,
  },
  {
    key: "gtm-body",
    label: "Google Tag Manager body script",
    description: "Enter the GTM container ID or its standard body snippet.",
    placeholder: "GTM-ABC1234",
    defaultLocation: "body-start",
    multiline: true,
    integration: true,
  },
  {
    key: "ga4",
    label: "Google Analytics 4 measurement ID",
    description: "Enter a GA4 measurement ID such as G-ABC1234567.",
    placeholder: "G-ABC1234567",
    defaultLocation: "head",
    integration: true,
  },
  {
    key: "meta-pixel",
    label: "Meta Pixel ID / script",
    description: "Enter a numeric Pixel ID or its standard Meta Pixel snippet.",
    placeholder: "123456789012345",
    defaultLocation: "head",
    integration: true,
  },
  {
    key: "clarity",
    label: "Microsoft Clarity ID",
    description: "Enter the project ID shown in your Clarity install code.",
    placeholder: "abcdefghij",
    defaultLocation: "head",
    integration: true,
  },
  {
    key: "pinterest",
    label: "Pinterest website verification tag",
    description: "Paste the exact meta tag provided by Pinterest.",
    placeholder: '<meta name="p:domain_verify" content="..." />',
    defaultLocation: "head",
    multiline: true,
    integration: true,
  },
  {
    key: "custom-html",
    label: "Custom HTML",
    description: "HTML is sanitized before being added to the published website.",
    placeholder: "<div>Your custom HTML</div>",
    defaultLocation: "body-end",
    multiline: true,
  },
  {
    key: "custom-css",
    label: "Custom CSS",
    description: "CSS is added in a style element at the selected location.",
    placeholder: ".your-selector { color: #157e70; }",
    defaultLocation: "head",
    multiline: true,
  },
  {
    key: "custom-javascript",
    label: "Custom JavaScript",
    description: "JavaScript runs on your published website. Only add code you trust.",
    placeholder: "document.documentElement.dataset.custom = \"enabled\";",
    defaultLocation: "body-end",
    multiline: true,
  },
];

export const websiteCustomCodeStorageKey = "customCodeEntries";

const codeKeys = new Set<WebsiteCustomCodeKey>(
  websiteCustomCodeFields.map(({ key }) => key),
);

export function parseWebsiteCustomCodeEntries(value: unknown): WebsiteCustomCodeEntry[] {
  if (typeof value !== "string" || value.trim() === "") return [];
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed)) {
    throw new Error("The saved custom code settings are invalid.");
  }

  const entries: WebsiteCustomCodeEntry[] = [];
  for (const candidate of parsed) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
      throw new Error("A saved custom code entry is invalid.");
    }
    const entry = candidate as Record<string, unknown>;
    if (
      typeof entry.key !== "string" ||
      !codeKeys.has(entry.key as WebsiteCustomCodeKey) ||
      typeof entry.value !== "string" ||
      (entry.location !== "head" && entry.location !== "body-start" && entry.location !== "body-end") ||
      (entry.source !== "manual" && entry.source !== "automatic") ||
      typeof entry.websiteId !== "string" ||
      !isWebsiteCustomCodeStatus(entry.status)
    ) {
      throw new Error("A saved custom code entry is invalid.");
    }
    if (entries.some((item) => item.key === entry.key)) {
      throw new Error("The saved custom code settings contain duplicate entries.");
    }
    entries.push(entry as WebsiteCustomCodeEntry);
  }
  return entries;
}

function isWebsiteCustomCodeStatus(value: unknown): value is WebsiteCustomCodeStatus {
  return value === "not-installed" ||
    value === "pending" ||
    value === "installed" ||
    value === "verified" ||
    value === "failed";
}

export function validateWebsiteCustomCode(
  key: WebsiteCustomCodeKey,
  value: string,
): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Enter a value before saving.";
  if (value.length > 20000) return "Custom code must be 20,000 characters or fewer.";

  switch (key) {
    case "search-console":
      return /<meta\b(?=[^>]*\bname\s*=\s*["']google-site-verification["'])(?=[^>]*\bcontent\s*=\s*["'][^"']+["'])[^>]*\/?>/i.test(trimmed)
        ? null
        : "Paste a Google verification meta tag with a content value.";
    case "gtm-head":
    case "gtm-body":
      return /GTM-[A-Z0-9]+/i.test(trimmed)
        ? null
        : "Enter a valid GTM container ID or a snippet containing one.";
    case "ga4":
      return /(?:^|[^A-Z0-9])G-[A-Z0-9]{6,}(?:$|[^A-Z0-9])/i.test(trimmed)
        ? null
        : "Enter a valid GA4 measurement ID, for example G-ABC1234567.";
    case "meta-pixel":
      return /(?:^|\D)\d{5,20}(?:\D|$)/.test(trimmed)
        ? null
        : "Enter a numeric Meta Pixel ID or a snippet containing one.";
    case "clarity":
      return /^[a-z0-9-]{5,40}$/i.test(trimmed) ||
        /clarity\.ms\/tag\/([a-z0-9-]{5,40})/i.test(trimmed)
        ? null
        : "Enter a valid Microsoft Clarity project ID.";
    case "pinterest":
      return /<meta\b(?=[^>]*\bname\s*=\s*["']p:domain_verify["'])(?=[^>]*\bcontent\s*=\s*["'][^"']+["'])[^>]*\/?>/i.test(trimmed)
        ? null
        : "Paste a Pinterest p:domain_verify meta tag with a content value.";
    case "custom-html":
      return /<\s*(script|iframe|object|embed|base)\b|\bon[a-z]+\s*=|javascript\s*:|<meta\b(?=[^>]*http-equiv\s*=\s*["']?refresh)/i.test(trimmed)
        ? "Scripts, embedded documents, unsafe redirects, event handlers, and javascript: URLs are not allowed here."
        : null;
    case "custom-css":
      return /@import\b|expression\s*\(|javascript\s*:/i.test(trimmed)
        ? "CSS imports, expressions, and javascript: URLs are not allowed."
        : null;
    case "custom-javascript":
      return /<\/script/i.test(trimmed)
        ? "Remove script tags; enter JavaScript only."
        : null;
  }
}

export function getWebsiteCustomCodeEntriesFromConfiguration(
  configuration: Record<string, unknown> | undefined,
): WebsiteCustomCodeEntry[] {
  return parseWebsiteCustomCodeEntries(
    configuration?.[websiteCustomCodeStorageKey],
  );
}

function designUpdatePayload(design: WebsiteDesign) {
  return {
    theme_preset_id: design.theme_preset_id,
    header_template_id: design.header_template_id,
    footer_template_id: design.footer_template_id,
    color_overrides: design.color_overrides ?? {},
    header_overrides: design.header_overrides ?? {},
    footer_overrides: design.footer_overrides ?? {},
    header_menu: (design.header_menu ?? []).map(({ page_id, label }) => ({ page_id, label })),
    footer_menu: (design.footer_menu ?? []).map(({ page_id, label }) => ({ page_id, label })),
    single_post_template: design.single_post_template ?? defaultWebsiteSinglePostTemplate,
  };
}

function assertWebsiteCodeScope(websiteId: string, entries: WebsiteCustomCodeEntry[]) {
  if (entries.some((entry) => entry.websiteId !== websiteId)) {
    throw new Error("The saved custom code belongs to a different website.");
  }
  return entries;
}

export async function getWebsiteCustomCodeEntries(websiteId: string) {
  const { design } = await getWebsiteDesign(websiteId);
  return assertWebsiteCodeScope(
    websiteId,
    parseWebsiteCustomCodeEntries(
      design.header_overrides?.[websiteCustomCodeStorageKey],
    ),
  );
}

export async function saveWebsiteCustomCodeEntry(
  websiteId: string,
  entry: WebsiteCustomCodeEntry,
) {
  return saveWebsiteCustomCodeEntries(websiteId, [entry]);
}

export async function saveWebsiteCustomCodeEntries(
  websiteId: string,
  newEntries: WebsiteCustomCodeEntry[],
) {
  if (newEntries.length === 0) return getWebsiteCustomCodeEntries(websiteId);
  for (const entry of newEntries) {
    if (entry.websiteId !== websiteId) {
      throw new Error("Custom code cannot be saved for a different website.");
    }
    const validationError = validateWebsiteCustomCode(entry.key, entry.value);
    if (validationError) throw new Error(`${entry.key}: ${validationError}`);
  }

  if (new Set(newEntries.map(({ key }) => key)).size !== newEntries.length) {
    throw new Error("A custom code installation cannot contain duplicate entries.");
  }

  const { design } = await getWebsiteDesign(websiteId);
  const entries = assertWebsiteCodeScope(
    websiteId,
    parseWebsiteCustomCodeEntries(
      design.header_overrides?.[websiteCustomCodeStorageKey],
    ),
  );
  for (const entry of newEntries) {
    const existing = entries.find((item) => item.key === entry.key);
    if (existing?.source === "manual" && entry.source === "automatic") {
      throw new Error(`The ${entry.key} code was added manually. Edit or remove it in Header → Custom Code first.`);
    }
  }
  const updatedEntries = [
    ...entries.filter((item) => !newEntries.some(({ key }) => key === item.key)),
    ...newEntries.map((entry) => ({ ...entry, status: "installed" as const })),
  ];
  const gtmIds = updatedEntries
    .filter((entry) => entry.key === "gtm-head" || entry.key === "gtm-body")
    .map((entry) => entry.value.match(/GTM-[A-Z0-9]+/i)?.[0].toUpperCase())
    .filter((id): id is string => Boolean(id));
  if (new Set(gtmIds).size > 1) {
    throw new Error("The GTM head and body codes must use the same container ID.");
  }
  const headerOverrides: WebsiteHeaderOverrides = {
    ...design.header_overrides,
    [websiteCustomCodeStorageKey]: JSON.stringify(updatedEntries),
  };
  await updateWebsiteDesign(websiteId, {
    ...designUpdatePayload(design),
    header_overrides: headerOverrides,
  });
  return updatedEntries;
}

export async function removeWebsiteCustomCodeEntry(
  websiteId: string,
  key: WebsiteCustomCodeKey,
) {
  const { design } = await getWebsiteDesign(websiteId);
  const entries = assertWebsiteCodeScope(
    websiteId,
    parseWebsiteCustomCodeEntries(
      design.header_overrides?.[websiteCustomCodeStorageKey],
    ),
  );
  if (!entries.some((entry) => entry.key === key)) return entries;
  const remaining = entries.filter((entry) => entry.key !== key);
  const headerOverrides: WebsiteHeaderOverrides = {
    ...design.header_overrides,
    [websiteCustomCodeStorageKey]: JSON.stringify(remaining),
  };
  await updateWebsiteDesign(websiteId, {
    ...designUpdatePayload(design),
    header_overrides: headerOverrides,
  });
  return remaining;
}

export async function disconnectManagedWebsiteCustomCodeEntries(
  websiteId: string,
  keys: WebsiteCustomCodeKey[],
) {
  const { design } = await getWebsiteDesign(websiteId);
  const entries = assertWebsiteCodeScope(
    websiteId,
    parseWebsiteCustomCodeEntries(
      design.header_overrides?.[websiteCustomCodeStorageKey],
    ),
  );
  const remaining = entries.filter(
    (entry) => !keys.includes(entry.key) || entry.source !== "automatic",
  );
  if (remaining.length === entries.length) return entries;
  const headerOverrides: WebsiteHeaderOverrides = {
    ...design.header_overrides,
    [websiteCustomCodeStorageKey]: JSON.stringify(remaining),
  };
  await updateWebsiteDesign(websiteId, {
    ...designUpdatePayload(design),
    header_overrides: headerOverrides,
  });
  return remaining;
}
