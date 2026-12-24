import type { SignInCredentials, User, UserRoleName } from "@/types/user";
import type { WebsitePageSection } from "@/lib/website-page-content";

type AuthResponse = {
  user?: unknown;
  data?: unknown;
  message?: string;
};

export type ApiValidationErrors = Record<string, string[]>;

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly validationErrors: ApiValidationErrors = {},
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

function getValidationErrors(payload: unknown): ApiValidationErrors {
  if (
    !payload ||
    typeof payload !== "object" ||
    !("errors" in payload) ||
    !payload.errors ||
    typeof payload.errors !== "object" ||
    Array.isArray(payload.errors)
  ) {
    return {};
  }

  const validationErrors: ApiValidationErrors = {};
  for (const [field, value] of Object.entries(payload.errors)) {
    const messages = Array.isArray(value)
      ? value.filter((message): message is string => typeof message === "string")
      : typeof value === "string"
        ? [value]
        : [];
    if (messages.length > 0) validationErrors[field] = messages;
  }

  return validationErrors;
}

export type Website = {
  id: string;
  name: string;
  url: string;
  status?: string;
  category?: string;
  description?: string;
  timezone?: string;
  creationStatus?: "creating" | "ready";
  creationEndsAt?: string;
  createdAt?: string;
};

export type WebsiteCreationStatus = {
  status: "creating" | "ready";
  endsAt: string | null;
  remainingSeconds: number;
};

export type WebsiteSearchConsoleStatus = {
  configured: boolean;
  connected: boolean;
  hasScope: boolean;
  siteUrl: string | null;
  connectedAt: string | null;
};

export type WebsiteAnalyticsStatus = {
  configured: boolean;
  connected: boolean;
  propertyId: string | null;
};

export type WebsiteToolContent = {
  url: string;
  pageCount: number;
  content: string;
};

function normalizeWebsiteToolContent(payload: unknown): WebsiteToolContent {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ApiRequestError("The generated website content response was invalid.");
  }

  const response = payload as Record<string, unknown>;
  const pageCount = response.pageCount ?? response.page_count;
  if (
    typeof response.url !== "string" ||
    typeof response.content !== "string" ||
    typeof pageCount !== "number" ||
    !Number.isInteger(pageCount) ||
    pageCount < 0
  ) {
    throw new ApiRequestError("The generated website content response was invalid.");
  }

  return { url: response.url, pageCount, content: response.content };
}

export type WebsiteDnsRecord = {
  id: string;
  type: string;
  name: string;
  content: string | null;
  ttl: number;
  proxied: boolean;
  priority?: number;
  data?: Record<string, string | number>;
};

export type WebsiteDnsRecordInput = {
  type: string;
  name: string;
  content?: string;
  ttl: number;
  proxied?: boolean;
  priority?: number;
  data?: Record<string, string | number>;
};

export type WebsiteDnsResponse = {
  configured: boolean;
  zone: string;
  records: WebsiteDnsRecord[];
};

export type WebsiteDomainMethod = "A_RECORD" | "NAMESERVER";

export type WebsiteDomainStatus =
  | "disconnected"
  | "pending"
  | "verification_in_progress"
  | "connected"
  | "failed"
  | "awaiting_dns_configuration"
  | "validation_required"
  | "validation_successful"
  | "pending_activation"
  | "active";

export type WebsiteDomainConnection = {
  domain: string | null;
  pending_domain: string | null;
  validated_domain: string | null;
  domain_validated_at: string | null;
  method: WebsiteDomainMethod | null;
  nameservers: string[];
  dns_verification_status: WebsiteDomainStatus;
  connection_status: WebsiteDomainStatus;
  ssl_status: "not_started" | "ssl_pending" | "ssl_active" | "failed" | null;
  server_ip: string | null;
  cloudflare_configured: boolean;
};

export type WebsiteDomainRecord = {
  id: number;
  domain: string;
  method: WebsiteDomainMethod | null;
  is_primary: boolean;
  dns_verification_status: WebsiteDomainStatus;
  connection_status: WebsiteDomainStatus;
  ssl_status: "not_started" | "ssl_pending" | "ssl_active" | "failed" | null;
  domain_validated_at: string | null;
  nameservers?: string[];
};

export type WebsiteDomainsResponse = {
  domains: WebsiteDomainRecord[];
  server_ip: string | null;
};

export type WebsitePage = {
  id: string;
  websiteId: string;
  title: string;
  slug: string;
  path?: string;
  status?: "draft" | "published" | "scheduled";
  content: string;
  seoTitle?: string | null;
  metaDescription?: string | null;
  primaryKeyword?: string | null;
  secondaryKeywords?: string[];
  featuredImage?: string | null;
  canonicalUrl?: string | null;
  indexable?: boolean;
  openGraphTitle?: string | null;
  openGraphDescription?: string | null;
  openGraphImage?: string | null;
  twitterTitle?: string | null;
  twitterDescription?: string | null;
  twitterImage?: string | null;
  schemaMarkup?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type WebsitePostBlock =
  | { id: string; type: "paragraph" | "quote"; text: string }
  | { id: string; type: "heading"; text: string; level: 1 | 2 | 3 | 4 | 5 | 6 }
  | { id: string; type: "image"; src: string; alt: string; caption?: string }
  | { id: string; type: "list"; items: string[]; ordered?: boolean }
  | { id: string; type: "separator" }
  | { id: string; type: "button"; url: string; label: string };

export type WebsitePostStatus = "draft" | "published" | "scheduled";

export const websitePostSidebarSections = [
  { key: "metadata", label: "Author and date" },
  { key: "categories", label: "Categories" },
  { key: "tags", label: "Tags" },
] as const;

export type WebsitePostSidebarSection = (typeof websitePostSidebarSections)[number]["key"];

export type WebsitePostLayout = {
  content_width: "container" | "fluid";
  sidebar_enabled: boolean;
  sidebar_sections: WebsitePostSidebarSection[];
  sidebar_width: number;
  hero_background_image: string | null;
  hero_background_color: string | null;
  hero_text_color: string | null;
  hero_overlay_color: string | null;
  hero_overlay_opacity: number | null;
  hero_vertical_padding: number | null;
};

export const defaultWebsitePostLayout: WebsitePostLayout = {
  content_width: "container",
  sidebar_enabled: true,
  sidebar_sections: websitePostSidebarSections.map(({ key }) => key),
  sidebar_width: 280,
  hero_background_image: null,
  hero_background_color: null,
  hero_text_color: null,
  hero_overlay_color: null,
  hero_overlay_opacity: null,
  hero_vertical_padding: null,
};

export type WebsitePostInput = {
  title: string;
  slug: string;
  excerpt: string;
  content: WebsitePostBlock[];
  layout: WebsitePostLayout;
  status: WebsitePostStatus;
  scheduled_at: string | null;
  featured_image: string | null;
  allow_comments: boolean;
  seo_title: string | null;
  meta_description: string | null;
  featured_image_alt?: string | null;
  focus_keyword?: string | null;
  categories: string[];
  tags: string[];
};

export type WebsitePostAIDraft = Pick<
  WebsitePostInput,
  "title" | "excerpt" | "content" | "seo_title" | "meta_description" | "categories" | "tags"
> & { word_count: number; link_count: number };

export type WebsitePostTerm = {
  id: string;
  kind: "category" | "tag";
  name: string;
  slug: string;
};

export type WebsitePost = {
  id: string;
  websiteId: string;
  title: string;
  slug: string;
  excerpt: string;
  content: WebsitePostBlock[];
  layout: WebsitePostLayout;
  status: WebsitePostStatus;
  scheduledAt: string | null;
  publishedAt: string | null;
  featuredImage: string | null;
  featuredImageAlt?: string | null;
  allowComments: boolean;
  seoTitle: string | null;
  metaDescription: string | null;
  focusKeyword?: string | null;
  categories: string[];
  tags: string[];
  authorName: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type WebsitePostComment = {
  id: string;
  postId: string;
  postTitle: string | null;
  postSlug: string | null;
  authorName: string;
  authorEmail: string;
  body: string;
  status: "pending" | "approved" | "spam";
  createdAt: string | null;
};

export type WebsitePostRevision = {
  id: string;
  userName: string | null;
  createdAt: string | null;
  snapshot: Pick<
    WebsitePost,
    | "title"
    | "slug"
    | "excerpt"
    | "content"
    | "layout"
    | "featuredImage"
    | "featuredImageAlt"
    | "seoTitle"
    | "metaDescription"
    | "focusKeyword"
    | "allowComments"
    | "categories"
    | "tags"
  >;
};

export type PublicWebsiteBlog = {
  mode: "listing" | "post";
  posts?: WebsitePost[];
  post?: WebsitePost | null;
  comments?: Array<{ id: string; authorName: string; body: string; createdAt: string | null }>;
  pagination?: { currentPage: number; lastPage: number; hasMore: boolean };
};

export type WebsiteSeoStatus = "passed" | "warning" | "needs_improvement";

export type WebsiteSeoCheck = {
  key: string;
  label: string;
  status: WebsiteSeoStatus;
  message: string;
  [detail: string]: unknown;
};

export type WebsiteInternalLinkSuggestion = {
  target_page_id: number;
  target_page_name: string;
  target_path: string;
  anchor_text: string;
  section_index: number | null;
  reason: string;
};

export type WebsiteSeoReport = {
  overall_status: WebsiteSeoStatus;
  checks: WebsiteSeoCheck[];
  internal_linking: {
    suggestions: WebsiteInternalLinkSuggestion[];
    broken_links: Array<{
      source_page_id: number;
      source_page_name: string;
      anchor_text: string;
      url: string;
      reason: string;
    }>;
    orphan_pages: Array<{
      page_id: number;
      page_name: string;
      path: string | null;
    }>;
  };
  recommendations: string[];
};

export type WebsitePageGenerationDraft = {
  page_title: string;
  seo: {
    seo_title: string;
    meta_description: string;
    primary_keyword: string;
    secondary_keywords: string[];
  };
  sections: WebsitePageSection[];
  content: string;
  link_suggestions: WebsiteInternalLinkSuggestion[];
};

export type WebsitePageGenerationField =
  | "page_title"
  | "seo_title"
  | "meta_description"
  | "primary_keyword"
  | "secondary_keywords"
  | "section_heading"
  | "section_body"
  | "button_text"
  | "image_alt"
  | "feature_items";

export type WebsiteMedia = {
  id: string;
  websiteId: string;
  name: string;
  title: string;
  altText: string;
  description: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt?: string;
};

export type WebsiteTemplateOption = {
  id: number;
  name: string;
  description: string | null;
  configuration: Record<string, unknown>;
  is_default: boolean;
};

export type HeaderSpacing = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type WebsiteHeaderOverrides = {
  backgroundColor?: string;
  textColor?: string;
  linkColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  logoUrl?: string | null;
  showLogo?: boolean;
  logoWidth?: number;
  logoHeight?: number;
  logoMargin?: HeaderSpacing;
  logoPadding?: HeaderSpacing;
  [key: string]: string | number | boolean | HeaderSpacing | null | undefined;
};

export type WebsiteFooterSocialLinks = {
  facebook?: string | null;
  instagram?: string | null;
  linkedin?: string | null;
  youtube?: string | null;
  tiktok?: string | null;
};

export type WebsiteFooterOverrides = {
  backgroundColor?: string;
  textColor?: string;
  linkColor?: string;
  logoSection?: boolean;
  navigationSections?: boolean;
  contactSection?: boolean;
  socialSection?: boolean;
  showLogo?: boolean;
  logoUrl?: string | null;
  logoWidth?: number;
  logoHeight?: number;
  logoMargin?: HeaderSpacing;
  logoPadding?: HeaderSpacing;
  description?: string | null;
  contactEmail?: string | null;
  contactWhatsApp?: string | null;
  contactPhone?: string | null;
  contactAddress?: string | null;
  socialLinks?: WebsiteFooterSocialLinks;
  copyrightTemplate?: string | null;
  showPoweredBy?: boolean;
  [key: string]: string | number | boolean | HeaderSpacing | WebsiteFooterSocialLinks | null | undefined;
};

export type WebsiteDesign = {
  theme_preset_id: number | null;
  header_template_id: number | null;
  footer_template_id: number | null;
  primary_color: string | null;
  color_overrides: Record<string, string>;
  header_overrides: WebsiteHeaderOverrides;
  footer_overrides: WebsiteFooterOverrides;
  header_menu: Array<{ page_id: number; label: string; path: string }>;
  footer_menu: Array<{ page_id: number; label: string; path: string }>;
  single_post_template: WebsiteSinglePostTemplate;
  theme: (WebsiteTemplateOption & { configuration: Record<string, string | boolean> }) | null;
  header: WebsiteTemplateOption | null;
  footer: WebsiteTemplateOption | null;
};

export const websiteSinglePostSections = [
  { key: "title", label: "Post title", description: "The post heading." },
  { key: "metadata", label: "Author and date", description: "Author name and publication date." },
  { key: "excerpt", label: "Excerpt", description: "The post summary." },
  { key: "categories", label: "Categories", description: "The post's categories." },
  { key: "content", label: "Post content", description: "The full post body." },
  { key: "tags", label: "Tags", description: "The post's tags." },
  { key: "comments", label: "Comments", description: "Approved comments." },
  { key: "comment_form", label: "Comment form", description: "A form for readers to submit comments." },
  { key: "back_link", label: "Back to blog link", description: "A link to the blog listing." },
] as const;

export type WebsiteSinglePostSection = (typeof websiteSinglePostSections)[number]["key"];

export type WebsiteSinglePostTemplate = {
  sections: WebsiteSinglePostSection[];
  title_banner: {
    background_color: string;
    text_color: string;
    vertical_padding: number;
    background_image: string | null;
    overlay_color: string;
    overlay_opacity: number;
  };
};

export const defaultWebsiteSinglePostTemplate: WebsiteSinglePostTemplate = {
  sections: websiteSinglePostSections.map(({ key }) => key),
  title_banner: {
    background_color: "#17212b",
    text_color: "#ffffff",
    vertical_padding: 64,
    background_image: null,
    overlay_color: "#000000",
    overlay_opacity: 45,
  },
};

export type WebsiteDesignOptions = {
  themes: WebsiteTemplateOption[];
  headers: WebsiteTemplateOption[];
  footers: WebsiteTemplateOption[];
};

export type WebsiteDesignResponse = {
  design: WebsiteDesign;
  options: WebsiteDesignOptions;
};

export type PublicWebsiteTemplate = {
  id: number;
  name: string;
  configuration: Record<string, unknown>;
  is_default?: boolean;
};

export type PublicWebsiteLayout = {
  header: PublicWebsiteTemplate | null;
  footer: PublicWebsiteTemplate | null;
};

export type PublicWebsiteDesign = {
  theme: { configuration: Record<string, unknown> } | null;
  header_overrides?: Record<string, unknown>;
  header_menu: Array<{ page_id: number; label: string; path: string }>;
  footer_menu: Array<{ page_id: number; label: string; path: string }>;
  single_post_template?: WebsiteSinglePostTemplate;
};

function getApiBaseUrl() {
  if (!process.env.NEXT_PUBLIC_LARAVEL_API_URL?.trim()) {
    throw new Error(
      "Authentication is not connected yet. Set NEXT_PUBLIC_LARAVEL_API_URL after the Laravel API is available.",
    );
  }
  return "/api";
}

export function isLaravelApiConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_LARAVEL_API_URL?.trim());
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const isFormData =
    typeof FormData !== "undefined" && init?.body instanceof FormData;
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(init?.body && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : `The request failed (${response.status}).`;
    throw new ApiRequestError(message, getValidationErrors(payload));
  }

  return payload as T;
}

function normalizeUser(value: unknown, fallbackRole?: UserRoleName): User | null {
  if (!value || typeof value !== "object") return null;
  const user = value as Record<string, unknown>;
  const rawUserRole = user.role;
  const role =
    rawUserRole && typeof rawUserRole === "object"
      ? (rawUserRole as Record<string, unknown>)
      : null;
  const id = user.id;
  const firstName = user.firstName ?? user.firstname ?? user.first_name;
  const lastName = user.lastName ?? user.lastname ?? user.last_name;
  const email = user.email;
  const roleId = role?.id ?? user.roleId ?? user.role_id;
  const rawRoleName =
    typeof rawUserRole === "string" ? rawUserRole : role?.name;
  const roleName =
    rawRoleName == null ? fallbackRole ?? null : normalizeRoleName(rawRoleName);
  const createdAt = user.createdAt ?? user.created_at;
  const fullName =
    typeof user.name === "string"
      ? user.name.trim().split(/\s+/).filter(Boolean)
      : [];

  if (
    (typeof id !== "string" && typeof id !== "number") ||
    typeof email !== "string" ||
    !roleName
  ) {
    return null;
  }

  const normalizedFirstName =
    typeof firstName === "string" && firstName.trim()
      ? firstName.trim()
      : fullName[0] ?? email.split("@")[0];
  const normalizedLastName =
    typeof lastName === "string" && lastName.trim()
      ? lastName.trim()
      : fullName.slice(1).join(" ");
  const normalizedRoleId =
    typeof roleId === "string" || typeof roleId === "number"
      ? roleId
      : roleName;

  return {
    id: String(id),
    firstName: normalizedFirstName,
    lastName: normalizedLastName,
    email,
    role: { id: normalizedRoleId, name: roleName },
    ...(typeof createdAt === "string" ? { createdAt } : {}),
  };
}

function normalizeRoleName(value: unknown): UserRoleName | null {
  if (typeof value !== "string") return null;
  const roleName = value.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (roleName === "owner" || roleName === "system_owner") return "owner";
  if (roleName === "admin" || roleName === "administrator") return "admin";
  if (roleName === "member" || roleName === "team_member") return "team_member";
  return null;
}

function extractUser(payload: AuthResponse): User {
  let candidate = payload.user ?? payload.data ?? payload;
  if (
    candidate &&
    typeof candidate === "object" &&
    "user" in candidate &&
    candidate.user
  ) {
    candidate = candidate.user;
  }

  const user = normalizeUser(candidate);
  if (!user) {
    throw new Error(
      "The auth API response must include the user's id, email, and a supported role.",
    );
  }

  return user;
}

export async function signIn(credentials: SignInCredentials) {
  const body = new URLSearchParams({
    email: credentials.email,
    password: credentials.password,
  });
  const payload = await request<AuthResponse>("/login", {
    method: "POST",
    body,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return extractUser(payload);
}

export async function registerAdmin(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}) {
  const body = new URLSearchParams({
    firstname: input.firstName,
    lastname: input.lastName,
    email: input.email,
    password: input.password,
  });
  const payload = await request<AuthResponse>("/register", {
    method: "POST",
    body,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return payload.message;
}

export async function requestPasswordReset(email: string) {
  const body = new URLSearchParams({ email });
  const payload = await request<{ message?: string }>("/forgot-password", {
    method: "POST",
    body,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return payload.message;
}

export async function getCurrentUser() {
  const payload = await request<AuthResponse>("/user");
  return extractUser(payload);
}

export async function getUsers(fallbackRole?: UserRoleName) {
  const payload = await request<unknown>("/users");
  const collection =
    payload && typeof payload === "object"
      ? "users" in payload
        ? payload.users
        : "data" in payload
          ? payload.data
          : payload
      : payload;
  const userList =
    Array.isArray(collection)
      ? collection
      : collection && typeof collection === "object" && "users" in collection
        ? collection.users
        : collection && typeof collection === "object" && "data" in collection
          ? collection.data
          : null;
  const users: Array<User | null> | null = Array.isArray(userList)
    ? userList.map((user) => normalizeUser(user, fallbackRole))
    : null;

  if (!users || users.some((user) => user === null)) {
    throw new Error("The users API must return users with an id, name, email, and role.");
  }
  return users.filter((user): user is User => user !== null);
}

function normalizeWebsite(value: unknown): Website | null {
  if (!value || typeof value !== "object") return null;
  const website = value as Record<string, unknown>;
  const id = website.id;
  const name = website.name;
  const rawUrl = website.url ?? website.website_url;
  const category = website.category;
  const status = website.status;
  const creationStatus = website.creationStatus ?? website.creation_status;
  const creationEndsAt = website.creationEndsAt ?? website.creation_ends_at;
  const description = website.description;
  const timezone = website.timezone;
  if (
    (typeof id !== "string" && typeof id !== "number") ||
    typeof name !== "string" ||
    typeof rawUrl !== "string" ||
    (status !== undefined && status !== null && typeof status !== "string") ||
    (creationStatus !== undefined &&
      creationStatus !== "creating" &&
      creationStatus !== "ready") ||
    (creationEndsAt !== undefined && creationEndsAt !== null &&
      typeof creationEndsAt !== "string") ||
    (description !== undefined && description !== null &&
      typeof description !== "string") ||
    (timezone !== undefined && timezone !== null &&
      typeof timezone !== "string") ||
    (creationStatus === "creating" &&
      (typeof creationEndsAt !== "string" ||
        !Number.isFinite(Date.parse(creationEndsAt))))
  ) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.protocol === "https:" && url.hostname.endsWith(".localhost")) {
    url.protocol = "http:";
  }

  const createdAt = website.createdAt ?? website.created_at;
  return {
    id: String(id),
    name: name.trim(),
    url: url.toString(),
    ...(typeof status === "string" && status.trim()
      ? { status: status.trim() }
      : {}),
    ...(typeof category === "string" && category.trim()
      ? { category: category.trim() }
      : {}),
    ...(typeof description === "string" && description.trim()
      ? { description: description.trim() }
      : {}),
    ...(typeof timezone === "string" && timezone.trim()
      ? { timezone: timezone.trim() }
      : {}),
    ...(creationStatus === "creating" || creationStatus === "ready"
      ? { creationStatus }
      : {}),
    ...(typeof creationEndsAt === "string"
      ? { creationEndsAt }
      : {}),
    ...(typeof createdAt === "string" ? { createdAt } : {}),
  };
}

export async function getWebsites() {
  const payload = await request<unknown>("/websites");
  const collection =
    payload && typeof payload === "object"
      ? "websites" in payload
        ? payload.websites
        : "data" in payload
          ? payload.data
          : payload
      : payload;
  const websiteList =
    Array.isArray(collection)
      ? collection
      : collection && typeof collection === "object" && "websites" in collection
        ? collection.websites
        : collection && typeof collection === "object" && "data" in collection
          ? collection.data
          : null;
  const websites: Array<Website | null> | null = Array.isArray(websiteList)
    ? websiteList.map(normalizeWebsite)
    : null;

  if (!websites || websites.some((website) => website === null)) {
    throw new Error("The websites API must return websites with an id, name, and valid URL.");
  }
  return websites.filter((website): website is Website => website !== null);
}

export async function getWebsiteById(websiteId: string) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}`,
  );
  if (!payload || typeof payload !== "object" || !("website" in payload)) {
    throw new Error("The websites API returned an invalid website.");
  }

  const website = normalizeWebsite(payload.website);
  if (!website) {
    throw new Error("The websites API returned an invalid website.");
  }
  return website;
}

export async function getWebsiteSearchConsoleStatus(
  websiteId: string,
): Promise<WebsiteSearchConsoleStatus> {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/search-console`,
  );
  if (
    !payload
    || typeof payload !== "object"
    || !("configured" in payload)
    || typeof payload.configured !== "boolean"
    || !("connected" in payload)
    || typeof payload.connected !== "boolean"
    || !("has_scope" in payload)
    || typeof payload.has_scope !== "boolean"
  ) {
    throw new Error("The Search Console API returned an invalid connection status.");
  }

  const siteUrl =
    "site_url" in payload && typeof payload.site_url === "string"
      ? payload.site_url
      : null;
  const connectedAt =
    "connected_at" in payload && typeof payload.connected_at === "string"
      ? payload.connected_at
      : null;

  return {
    configured: payload.configured,
    connected: payload.connected,
    hasScope: payload.has_scope,
    siteUrl,
    connectedAt,
  };
}

async function startGoogleAuthorization(path: string) {
  const payload = await request<unknown>(
    path,
    { method: "POST" },
  );
  if (
    !payload
    || typeof payload !== "object"
    || !("authorization_url" in payload)
    || typeof payload.authorization_url !== "string"
  ) {
    throw new Error("The Search Console API returned an invalid authorization URL.");
  }

  const authorizationUrl = new URL(payload.authorization_url);
  if (
    authorizationUrl.origin !== "https://accounts.google.com"
    || authorizationUrl.pathname !== "/o/oauth2/v2/auth"
  ) {
    throw new Error("The Search Console API returned an unexpected authorization URL.");
  }

  return authorizationUrl.toString();
}

export async function startWebsiteSearchConsoleConnection(websiteId: string) {
  return startGoogleAuthorization(
    `/websites/${encodeURIComponent(websiteId)}/search-console/connect`,
  );
}

export async function getWebsiteSearchConsoleSites(websiteId: string) {
  return request<{
    sites: Array<{ site_url: string; permission_level: string | null }>;
    selected_site_url: string | null;
  }>(`/websites/${encodeURIComponent(websiteId)}/search-console/sites`);
}

export async function selectWebsiteSearchConsoleSite(
  websiteId: string,
  siteUrl: string,
) {
  return request<{ site_url: string }>(
    `/websites/${encodeURIComponent(websiteId)}/search-console/site`,
    { method: "PUT", body: JSON.stringify({ site_url: siteUrl }) },
  );
}

export type WebsiteSearchConsoleReport = {
  start_date: string;
  end_date: string;
  totals: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  };
  rows: Array<{
    date: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
};

export async function getWebsiteSearchConsoleReport(websiteId: string) {
  return request<WebsiteSearchConsoleReport>(
    `/websites/${encodeURIComponent(websiteId)}/search-console/report`,
  );
}

export async function getWebsiteAnalyticsStatus(
  websiteId: string,
): Promise<WebsiteAnalyticsStatus> {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/analytics`,
  );
  if (
    !payload
    || typeof payload !== "object"
    || !("configured" in payload)
    || typeof payload.configured !== "boolean"
    || !("connected" in payload)
    || typeof payload.connected !== "boolean"
  ) {
    throw new Error("The Google Analytics API returned an invalid status.");
  }

  return {
    configured: payload.configured,
    connected: payload.connected,
    propertyId:
      "property_id" in payload && typeof payload.property_id === "string"
        ? payload.property_id
        : null,
  };
}

export async function startWebsiteAnalyticsConnection(websiteId: string) {
  return startGoogleAuthorization(
    `/websites/${encodeURIComponent(websiteId)}/analytics/connect`,
  );
}

export async function getWebsiteAnalyticsProperties(websiteId: string) {
  return request<{
    properties: Array<{ property_id: string; display_name: string }>;
    selected_property_id: string | null;
  }>(`/websites/${encodeURIComponent(websiteId)}/analytics/properties`);
}

export async function selectWebsiteAnalyticsProperty(
  websiteId: string,
  propertyId: string,
) {
  return request<{ property_id: string }>(
    `/websites/${encodeURIComponent(websiteId)}/analytics/property`,
    { method: "PUT", body: JSON.stringify({ property_id: propertyId }) },
  );
}

export type WebsiteAnalyticsReport = {
  start_date: string;
  end_date: string;
  totals: {
    active_users: number;
    sessions: number;
    page_views: number;
  };
  rows: Array<{
    date: string;
    active_users: number;
    sessions: number;
    page_views: number;
  }>;
};

export async function getWebsiteAnalyticsReport(websiteId: string) {
  return request<WebsiteAnalyticsReport>(
    `/websites/${encodeURIComponent(websiteId)}/analytics/report`,
  );
}

export async function getWebsiteSitemap(websiteId: string) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/sitemap`,
  );
  return normalizeWebsiteToolContent(payload);
}

export async function getWebsiteLlmsTxt(websiteId: string) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/llms-txt`,
  );
  return normalizeWebsiteToolContent(payload);
}

export async function getWebsiteDns(websiteId: string) {
  return request<WebsiteDnsResponse>(
    `/websites/${encodeURIComponent(websiteId)}/dns`,
  );
}

export async function getWebsiteDomain(websiteId: string) {
  return request<{ connection: WebsiteDomainConnection }>(
    `/websites/${encodeURIComponent(websiteId)}/domain`,
  );
}

export async function getWebsiteDomains(websiteId: string) {
  const payload: unknown = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/domains`,
  );

  if (
    !payload ||
    typeof payload !== "object" ||
    !("domains" in payload) ||
    !Array.isArray(payload.domains) ||
    !("server_ip" in payload) ||
    (payload.server_ip !== null && typeof payload.server_ip !== "string")
  ) {
    throw new ApiRequestError(
      "The Laravel domains API returned an invalid response. Confirm the Laravel API is updated and its migrations have run.",
    );
  }

  return payload as WebsiteDomainsResponse;
}

export async function addWebsiteDomain(
  websiteId: string,
  domain: string,
  method: WebsiteDomainMethod = "A_RECORD",
) {
  return request<{
    domain: WebsiteDomainRecord;
    server_ip: string | null;
    message: string;
  }>(`/websites/${encodeURIComponent(websiteId)}/domains`, {
    method: "POST",
    body: JSON.stringify({ domain, method }),
  });
}

export async function verifyWebsiteDomainRecord(
  websiteId: string,
  domainId: number,
) {
  return request<{
    domain: WebsiteDomainRecord;
    server_ip: string | null;
    message: string;
  }>(
    `/websites/${encodeURIComponent(websiteId)}/domains/${encodeURIComponent(domainId)}/verify`,
    { method: "POST", body: JSON.stringify({}) },
  );
}

export async function setWebsitePrimaryDomain(
  websiteId: string,
  domainId: number,
) {
  return request<{ domain: WebsiteDomainRecord }>(
    `/websites/${encodeURIComponent(websiteId)}/domains/${encodeURIComponent(domainId)}/primary`,
    { method: "PATCH", body: JSON.stringify({}) },
  );
}

export async function deleteWebsiteDomain(websiteId: string, domainId: number) {
  return request<{ deleted: boolean }>(
    `/websites/${encodeURIComponent(websiteId)}/domains/${encodeURIComponent(domainId)}`,
    { method: "DELETE" },
  );
}

export async function validateWebsiteDomain(websiteId: string, domain: string) {
  return request<{
    valid: boolean;
    server_ip: string;
    message: string;
    status: WebsiteDomainStatus;
  }>(
    `/websites/${encodeURIComponent(websiteId)}/domain/validate`,
    { method: "POST", body: JSON.stringify({ domain }) },
  );
}

export async function connectWebsiteDomain(
  websiteId: string,
  domain: string,
  method: WebsiteDomainMethod,
) {
  return request<{ connection: WebsiteDomainConnection; message: string }>(
    `/websites/${encodeURIComponent(websiteId)}/domain/connect`,
    { method: "POST", body: JSON.stringify({ domain, method }) },
  );
}

export async function verifyWebsiteDomain(websiteId: string) {
  return request<{ connection: WebsiteDomainConnection; message: string }>(
    `/websites/${encodeURIComponent(websiteId)}/domain/verify`,
    { method: "POST", body: JSON.stringify({}) },
  );
}

export async function createWebsiteDnsRecord(
  websiteId: string,
  record: WebsiteDnsRecordInput,
) {
  return request<{ record: WebsiteDnsRecord }>(
    `/websites/${encodeURIComponent(websiteId)}/dns/records`,
    { method: "POST", body: JSON.stringify(record) },
  );
}

export async function updateWebsiteDnsRecord(
  websiteId: string,
  recordId: string,
  record: WebsiteDnsRecordInput,
) {
  return request<{ record: WebsiteDnsRecord }>(
    `/websites/${encodeURIComponent(websiteId)}/dns/records/${encodeURIComponent(recordId)}`,
    { method: "PUT", body: JSON.stringify(record) },
  );
}

export async function deleteWebsiteDnsRecord(
  websiteId: string,
  recordId: string,
) {
  return request<{ deleted: boolean }>(
    `/websites/${encodeURIComponent(websiteId)}/dns/records/${encodeURIComponent(recordId)}`,
    { method: "DELETE" },
  );
}

export async function getWebsiteDesign(websiteId: string): Promise<WebsiteDesignResponse> {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/design`,
  );
  if (
    !payload ||
    typeof payload !== "object" ||
    !("design" in payload) ||
    !("options" in payload)
  ) {
    throw new Error("The website design API returned an invalid response.");
  }

  const response = payload as WebsiteDesignResponse;
  if (
    !response.design ||
    !Array.isArray(response.options?.themes) ||
    !Array.isArray(response.options?.headers) ||
    !Array.isArray(response.options?.footers)
  ) {
    throw new Error("The website design API returned invalid templates.");
  }
  return response;
}

export async function updateWebsiteDesign(
  websiteId: string,
  input: {
    theme_preset_id: number | null;
    header_template_id: number | null;
    footer_template_id: number | null;
    color_overrides: Record<string, string>;
    header_overrides: WebsiteHeaderOverrides;
    footer_overrides: WebsiteFooterOverrides;
    header_menu: Array<{ page_id: number; label: string }>;
    footer_menu: Array<{ page_id: number; label: string }>;
    single_post_template: WebsiteSinglePostTemplate;
  },
) {
  return request<{ design: WebsiteDesign }>(
    `/websites/${encodeURIComponent(websiteId)}/design`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
}

function normalizeWebsitePage(value: unknown): WebsitePage | null {
  if (!value || typeof value !== "object") return null;
  const page = value as Record<string, unknown>;
  const id = page.id;
  const websiteId = page.websiteId ?? page.website_id;
  const title = page.title;
  const slug = page.slug;
  const path = page.path;
  const status = page.status;
  const content = page.content;
  const seoTitle = page.seoTitle ?? page.seo_title;
  const metaDescription = page.metaDescription ?? page.meta_description;
  const primaryKeyword = page.primaryKeyword ?? page.primary_keyword;
  const secondaryKeywords = page.secondaryKeywords ?? page.secondary_keywords;
  const featuredImage = page.featuredImage ?? page.featured_image;
  const canonicalUrl = page.canonicalUrl ?? page.canonical_url;
  const indexable = page.indexable;
  const openGraphTitle = page.openGraphTitle ?? page.open_graph_title;
  const openGraphDescription = page.openGraphDescription ?? page.open_graph_description;
  const openGraphImage = page.openGraphImage ?? page.open_graph_image;
  const twitterTitle = page.twitterTitle ?? page.twitter_title;
  const twitterDescription = page.twitterDescription ?? page.twitter_description;
  const twitterImage = page.twitterImage ?? page.twitter_image;
  const schemaMarkup = page.schemaMarkup ?? page.schema_markup;
  const createdAt = page.createdAt ?? page.created_at;
  const updatedAt = page.updatedAt ?? page.updated_at;

  if (
    (typeof id !== "string" && typeof id !== "number") ||
    (typeof websiteId !== "string" && typeof websiteId !== "number") ||
    typeof title !== "string" ||
    typeof slug !== "string" ||
    (path !== undefined && path !== null && typeof path !== "string") ||
    (status !== undefined &&
      status !== null &&
      status !== "draft" &&
      status !== "published" &&
      status !== "scheduled") ||
    (content !== null && content !== undefined && typeof content !== "string")
    || (seoTitle !== undefined && seoTitle !== null && typeof seoTitle !== "string")
    || (metaDescription !== undefined && metaDescription !== null && typeof metaDescription !== "string")
    || (primaryKeyword !== undefined && primaryKeyword !== null && typeof primaryKeyword !== "string")
    || (featuredImage !== undefined && featuredImage !== null && typeof featuredImage !== "string")
    || (canonicalUrl !== undefined && canonicalUrl !== null && typeof canonicalUrl !== "string")
    || (indexable !== undefined && typeof indexable !== "boolean")
    || (openGraphTitle !== undefined && openGraphTitle !== null && typeof openGraphTitle !== "string")
    || (openGraphDescription !== undefined && openGraphDescription !== null && typeof openGraphDescription !== "string")
    || (openGraphImage !== undefined && openGraphImage !== null && typeof openGraphImage !== "string")
    || (twitterTitle !== undefined && twitterTitle !== null && typeof twitterTitle !== "string")
    || (twitterDescription !== undefined && twitterDescription !== null && typeof twitterDescription !== "string")
    || (twitterImage !== undefined && twitterImage !== null && typeof twitterImage !== "string")
    || (schemaMarkup !== undefined && schemaMarkup !== null && typeof schemaMarkup !== "string")
    || (secondaryKeywords !== undefined && secondaryKeywords !== null &&
      (!Array.isArray(secondaryKeywords) ||
        secondaryKeywords.some((keyword) => typeof keyword !== "string")))
  ) {
    return null;
  }

  return {
    id: String(id),
    websiteId: String(websiteId),
    title: title.trim(),
    slug,
    ...(typeof path === "string" ? { path } : {}),
    ...(status === "draft" || status === "published" || status === "scheduled"
      ? { status }
      : {}),
    content: typeof content === "string" ? content : "",
    ...(typeof seoTitle === "string" || seoTitle === null ? { seoTitle } : {}),
    ...(typeof metaDescription === "string" || metaDescription === null
      ? { metaDescription }
      : {}),
    ...(typeof primaryKeyword === "string" || primaryKeyword === null
      ? { primaryKeyword }
      : {}),
    ...(typeof featuredImage === "string" || featuredImage === null ? { featuredImage } : {}),
    ...(typeof canonicalUrl === "string" || canonicalUrl === null ? { canonicalUrl } : {}),
    ...(typeof indexable === "boolean" ? { indexable } : {}),
    ...(typeof openGraphTitle === "string" || openGraphTitle === null ? { openGraphTitle } : {}),
    ...(typeof openGraphDescription === "string" || openGraphDescription === null
      ? { openGraphDescription }
      : {}),
    ...(typeof openGraphImage === "string" || openGraphImage === null
      ? { openGraphImage }
      : {}),
    ...(typeof twitterTitle === "string" || twitterTitle === null ? { twitterTitle } : {}),
    ...(typeof twitterDescription === "string" || twitterDescription === null
      ? { twitterDescription }
      : {}),
    ...(typeof twitterImage === "string" || twitterImage === null ? { twitterImage } : {}),
    ...(typeof schemaMarkup === "string" || schemaMarkup === null ? { schemaMarkup } : {}),
    ...(Array.isArray(secondaryKeywords)
      ? { secondaryKeywords: secondaryKeywords as string[] }
      : {}),
    ...(typeof createdAt === "string" ? { createdAt } : {}),
    ...(typeof updatedAt === "string" ? { updatedAt } : {}),
  };
}

function normalizeWebsitePostBlock(value: unknown): WebsitePostBlock | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const block = value as Record<string, unknown>;
  if (typeof block.id !== "string" || typeof block.type !== "string") return null;

  if (block.type === "paragraph" || block.type === "quote") {
    return typeof block.text === "string"
      ? { id: block.id, type: block.type, text: block.text }
      : null;
  }
  if (block.type === "heading") {
    return typeof block.text === "string" &&
      (block.level === 1 || block.level === 2 || block.level === 3 ||
        block.level === 4 || block.level === 5 || block.level === 6)
      ? { id: block.id, type: "heading", text: block.text, level: block.level }
      : null;
  }
  if (block.type === "image") {
    if (typeof block.src !== "string" || typeof block.alt !== "string") return null;
    return {
      id: block.id,
      type: "image",
      src: block.src,
      alt: block.alt,
      ...(typeof block.caption === "string" ? { caption: block.caption } : {}),
    };
  }
  if (block.type === "list") {
    return Array.isArray(block.items) &&
      block.items.every((item) => typeof item === "string")
      ? {
          id: block.id,
          type: "list",
          items: block.items,
          ...(typeof block.ordered === "boolean" ? { ordered: block.ordered } : {}),
        }
      : null;
  }
  if (block.type === "separator") return { id: block.id, type: "separator" };
  if (block.type === "button") {
    return typeof block.url === "string" && typeof block.label === "string"
      ? { id: block.id, type: "button", url: block.url, label: block.label }
      : null;
  }
  return null;
}

function normalizeWebsitePostLayout(value: unknown): WebsitePostLayout | null {
  if (value === null || value === undefined) {
    return {
      ...defaultWebsitePostLayout,
      sidebar_sections: [...defaultWebsitePostLayout.sidebar_sections],
    };
  }
  if (typeof value !== "object" || Array.isArray(value)) return null;

  const layout = value as Record<string, unknown>;
  const sections = layout.sidebar_sections;
  const heroBackgroundImage = layout.hero_background_image ?? null;
  const heroBackgroundColor = layout.hero_background_color ?? null;
  const heroTextColor = layout.hero_text_color ?? null;
  const heroOverlayColor = layout.hero_overlay_color ?? null;
  const heroOverlayOpacity = layout.hero_overlay_opacity ?? null;
  const heroVerticalPadding = layout.hero_vertical_padding ?? null;
  const allowedSections = websitePostSidebarSections.map(({ key }) => key);
  const isNullableString = (candidate: unknown): candidate is string | null =>
    candidate === null || typeof candidate === "string";
  if (
    (layout.content_width !== "container" && layout.content_width !== "fluid") ||
    typeof layout.sidebar_enabled !== "boolean" ||
    !Array.isArray(sections) ||
    sections.some((section) => typeof section !== "string" || !allowedSections.includes(section as WebsitePostSidebarSection)) ||
    new Set(sections).size !== sections.length ||
    typeof layout.sidebar_width !== "number" ||
    !Number.isInteger(layout.sidebar_width) ||
    layout.sidebar_width < 220 ||
    layout.sidebar_width > 420 ||
    (heroBackgroundImage !== null && typeof heroBackgroundImage !== "string") ||
    !isNullableString(heroBackgroundColor) ||
    !isNullableString(heroTextColor) ||
    !isNullableString(heroOverlayColor) ||
    (heroOverlayOpacity !== null &&
      (typeof heroOverlayOpacity !== "number" ||
        !Number.isInteger(heroOverlayOpacity) ||
        heroOverlayOpacity < 0 ||
        heroOverlayOpacity > 100)) ||
    (heroVerticalPadding !== null &&
      (typeof heroVerticalPadding !== "number" ||
        !Number.isInteger(heroVerticalPadding) ||
        heroVerticalPadding < 16 ||
        heroVerticalPadding > 160))
  ) {
    return null;
  }

  return {
    content_width: layout.content_width,
    sidebar_enabled: layout.sidebar_enabled,
    sidebar_sections: sections as WebsitePostSidebarSection[],
    sidebar_width: layout.sidebar_width,
    hero_background_image: heroBackgroundImage,
    hero_background_color: heroBackgroundColor,
    hero_text_color: heroTextColor,
    hero_overlay_color: heroOverlayColor,
    hero_overlay_opacity: heroOverlayOpacity,
    hero_vertical_padding: heroVerticalPadding,
  };
}

function normalizeWebsitePost(value: unknown): WebsitePost | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const post = value as Record<string, unknown>;
  const id = post.id;
  const websiteId = post.websiteId ?? post.website_id;
  const content = Array.isArray(post.content)
    ? post.content.map(normalizeWebsitePostBlock)
    : null;
  const layout = normalizeWebsitePostLayout(post.layout);
  const categories = post.categories;
  const tags = post.tags;
  const status = post.status;
  const scheduledAt = post.scheduledAt ?? post.scheduled_at ?? null;
  const publishedAt = post.publishedAt ?? post.published_at ?? null;
  const featuredImage = post.featuredImage ?? post.featured_image ?? null;
  const featuredImageAlt = post.featuredImageAlt ?? post.featured_image_alt ?? null;
  const allowComments = post.allowComments ?? post.allow_comments;
  const seoTitle = post.seoTitle ?? post.seo_title ?? null;
  const metaDescription = post.metaDescription ?? post.meta_description ?? null;
  const focusKeyword = post.focusKeyword ?? post.focus_keyword ?? null;
  const authorName = post.authorName ?? post.author_name ?? null;
  const createdAt = post.createdAt ?? post.created_at;
  const updatedAt = post.updatedAt ?? post.updated_at;

  if (
    (typeof id !== "string" && typeof id !== "number") ||
    (typeof websiteId !== "string" && typeof websiteId !== "number") ||
    typeof post.title !== "string" ||
    typeof post.slug !== "string" ||
    (post.excerpt !== null && post.excerpt !== undefined && typeof post.excerpt !== "string") ||
    !content ||
    content.some((block) => block === null) ||
    !layout ||
    (status !== "draft" && status !== "published" && status !== "scheduled") ||
    (scheduledAt !== null && typeof scheduledAt !== "string") ||
    (publishedAt !== null && typeof publishedAt !== "string") ||
    (featuredImage !== null && typeof featuredImage !== "string") ||
    (featuredImageAlt !== null && typeof featuredImageAlt !== "string") ||
    typeof allowComments !== "boolean" ||
    (seoTitle !== null && typeof seoTitle !== "string") ||
    (metaDescription !== null && typeof metaDescription !== "string") ||
    (focusKeyword !== null && typeof focusKeyword !== "string") ||
    (authorName !== null && typeof authorName !== "string") ||
    !Array.isArray(categories) ||
    categories.some((term) => typeof term !== "string") ||
    !Array.isArray(tags) ||
    tags.some((term) => typeof term !== "string")
  ) {
    return null;
  }

  return {
    id: String(id),
    websiteId: String(websiteId),
    title: post.title,
    slug: post.slug,
    excerpt: typeof post.excerpt === "string" ? post.excerpt : "",
    content: content.filter((block): block is WebsitePostBlock => block !== null),
    layout,
    status,
    scheduledAt,
    publishedAt,
    featuredImage,
    featuredImageAlt,
    allowComments,
    seoTitle,
    metaDescription,
    focusKeyword,
    categories,
    tags,
    authorName,
    createdAt: typeof createdAt === "string" ? createdAt : null,
    updatedAt: typeof updatedAt === "string" ? updatedAt : null,
  };
}

function normalizeWebsitePostComment(value: unknown): WebsitePostComment | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const comment = value as Record<string, unknown>;
  const id = comment.id;
  const postId = comment.postId ?? comment.post_id;
  const authorName = comment.authorName ?? comment.author_name;
  const authorEmail = comment.authorEmail ?? comment.author_email;
  const postTitle = comment.postTitle ?? comment.post_title ?? null;
  const postSlug = comment.postSlug ?? comment.post_slug ?? null;
  const createdAt = comment.createdAt ?? comment.created_at;
  if (
    (typeof id !== "string" && typeof id !== "number") ||
    (typeof postId !== "string" && typeof postId !== "number") ||
    typeof authorName !== "string" ||
    typeof authorEmail !== "string" ||
    typeof comment.body !== "string" ||
    (comment.status !== "pending" && comment.status !== "approved" && comment.status !== "spam") ||
    (postTitle !== null && typeof postTitle !== "string") ||
    (postSlug !== null && typeof postSlug !== "string")
  ) {
    return null;
  }
  return {
    id: String(id),
    postId: String(postId),
    postTitle: typeof postTitle === "string" ? postTitle : null,
    postSlug: typeof postSlug === "string" ? postSlug : null,
    authorName,
    authorEmail,
    body: comment.body,
    status: comment.status,
    createdAt: typeof createdAt === "string" ? createdAt : null,
  };
}

function normalizeWebsitePostRevision(value: unknown): WebsitePostRevision | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const revision = value as Record<string, unknown>;
  const id = revision.id;
  const userName = revision.userName ?? revision.user_name ?? null;
  const createdAt = revision.createdAt ?? revision.created_at;
  const snapshot = revision.snapshot;
  if (
    (typeof id !== "string" && typeof id !== "number") ||
    (userName !== null && typeof userName !== "string") ||
    !snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)
  ) {
    return null;
  }

  const rawSnapshot = snapshot as Record<string, unknown>;
  const post = normalizeWebsitePost({
    ...rawSnapshot,
    id: "revision",
    website_id: "revision",
    status: "draft",
    excerpt: rawSnapshot.excerpt ?? "",
    scheduled_at: null,
    published_at: null,
    author_name: null,
    categories: rawSnapshot.categories ?? [],
    tags: rawSnapshot.tags ?? [],
  });
  if (!post) return null;
  return {
    id: String(id),
    userName: typeof userName === "string" ? userName : null,
    createdAt: typeof createdAt === "string" ? createdAt : null,
    snapshot: {
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      layout: post.layout,
      featuredImage: post.featuredImage,
      featuredImageAlt: post.featuredImageAlt,
      seoTitle: post.seoTitle,
      metaDescription: post.metaDescription,
      focusKeyword: post.focusKeyword,
      allowComments: post.allowComments,
      categories: post.categories,
      tags: post.tags,
    },
  };
}

function isWebsiteSeoStatus(value: unknown): value is WebsiteSeoStatus {
  return value === "passed" || value === "warning" || value === "needs_improvement";
}

function normalizeInternalLinkSuggestion(
  value: unknown,
): WebsiteInternalLinkSuggestion | null {
  if (!value || typeof value !== "object") return null;
  const link = value as Record<string, unknown>;
  const targetPageId = link.target_page_id;
  if (
    (typeof targetPageId !== "number" && typeof targetPageId !== "string") ||
    !Number.isInteger(Number(targetPageId)) ||
    typeof link.target_page_name !== "string" ||
    typeof link.target_path !== "string" ||
    typeof link.anchor_text !== "string" ||
    (link.section_index !== null &&
      (typeof link.section_index !== "number" || !Number.isInteger(link.section_index))) ||
    typeof link.reason !== "string"
  ) {
    return null;
  }

  return {
    target_page_id: Number(targetPageId),
    target_page_name: link.target_page_name,
    target_path: link.target_path,
    anchor_text: link.anchor_text,
    section_index: link.section_index as number | null,
    reason: link.reason,
  };
}

function normalizeWebsiteSeoReport(value: unknown): WebsiteSeoReport | null {
  if (!value || typeof value !== "object") return null;
  const report = value as Record<string, unknown>;
  const internalLinking = report.internal_linking;
  if (
    !isWebsiteSeoStatus(report.overall_status) ||
    !Array.isArray(report.checks) ||
    !Array.isArray(report.recommendations) ||
    report.recommendations.some((recommendation) => typeof recommendation !== "string") ||
    !internalLinking ||
    typeof internalLinking !== "object"
  ) {
    return null;
  }

  const checks = report.checks.map((check) => {
    if (!check || typeof check !== "object") return null;
    const item = check as Record<string, unknown>;
    if (
      typeof item.key !== "string" ||
      typeof item.label !== "string" ||
      !isWebsiteSeoStatus(item.status) ||
      typeof item.message !== "string"
    ) {
      return null;
    }
    return item as WebsiteSeoCheck;
  });
  const links = internalLinking as Record<string, unknown>;
  const suggestions = Array.isArray(links.suggestions)
    ? links.suggestions.map(normalizeInternalLinkSuggestion)
    : null;
  const brokenLinks = Array.isArray(links.broken_links) ? links.broken_links : null;
  const orphanPages = Array.isArray(links.orphan_pages) ? links.orphan_pages : null;

  if (
    checks.some((check) => check === null) ||
    suggestions === null ||
    suggestions.some((suggestion) => suggestion === null) ||
    brokenLinks === null ||
    orphanPages === null
  ) {
    return null;
  }

  return {
    overall_status: report.overall_status,
    checks: checks.filter((check): check is WebsiteSeoCheck => check !== null),
    internal_linking: {
      suggestions: suggestions.filter(
        (suggestion): suggestion is WebsiteInternalLinkSuggestion => suggestion !== null,
      ),
      broken_links: brokenLinks as WebsiteSeoReport["internal_linking"]["broken_links"],
      orphan_pages: orphanPages as WebsiteSeoReport["internal_linking"]["orphan_pages"],
    },
    recommendations: report.recommendations as string[],
  };
}

function normalizeWebsitePageGenerationDraft(value: unknown): WebsitePageGenerationDraft | null {
  if (!value || typeof value !== "object") return null;
  const draft = value as Record<string, unknown>;
  const seo = draft.seo;
  if (!seo || typeof seo !== "object") return null;
  const metadata = seo as Record<string, unknown>;
  const linkSuggestions = Array.isArray(draft.link_suggestions)
    ? draft.link_suggestions.map(normalizeInternalLinkSuggestion)
    : null;

  if (
    typeof draft.page_title !== "string" ||
    typeof draft.content !== "string" ||
    !Array.isArray(draft.sections) ||
    typeof metadata.seo_title !== "string" ||
    typeof metadata.meta_description !== "string" ||
    typeof metadata.primary_keyword !== "string" ||
    !Array.isArray(metadata.secondary_keywords) ||
    metadata.secondary_keywords.some((keyword) => typeof keyword !== "string") ||
    linkSuggestions === null ||
    linkSuggestions.some((suggestion) => suggestion === null)
  ) {
    return null;
  }

  return {
    page_title: draft.page_title,
    seo: {
      seo_title: metadata.seo_title,
      meta_description: metadata.meta_description,
      primary_keyword: metadata.primary_keyword,
      secondary_keywords: metadata.secondary_keywords as string[],
    },
    sections: draft.sections as WebsitePageSection[],
    content: draft.content,
    link_suggestions: linkSuggestions.filter(
      (suggestion): suggestion is WebsiteInternalLinkSuggestion => suggestion !== null,
    ),
  };
}

export async function getWebsitePages(websiteId: string) {
  const payload = await request<unknown>(`/websites/${encodeURIComponent(websiteId)}/pages`);
  const pages =
    payload && typeof payload === "object" && "pages" in payload
      ? payload.pages
      : null;

  if (!Array.isArray(pages)) {
    throw new Error("The websites API must return a list of pages.");
  }

  const normalizedPages = pages.map(normalizeWebsitePage);
  if (normalizedPages.some((page) => page === null)) {
    throw new Error("The websites API returned an invalid page.");
  }
  return normalizedPages.filter((page): page is WebsitePage => page !== null);
}

export async function getWebsitePosts(websiteId: string) {
  const payload = await request<unknown>(`/websites/${encodeURIComponent(websiteId)}/posts`);
  if (!payload || typeof payload !== "object") {
    throw new Error("The website posts API returned an invalid response.");
  }
  const data = payload as Record<string, unknown>;
  if (!Array.isArray(data.posts) || !Array.isArray(data.terms)) {
    throw new Error("The website posts API must return posts and terms.");
  }
  const posts = data.posts.map(normalizeWebsitePost);
  const terms = data.terms.map((value): WebsitePostTerm | null => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const term = value as Record<string, unknown>;
    if (
      (typeof term.id !== "string" && typeof term.id !== "number") ||
      (term.kind !== "category" && term.kind !== "tag") ||
      typeof term.name !== "string" ||
      typeof term.slug !== "string"
    ) {
      return null;
    }
    return { id: String(term.id), kind: term.kind, name: term.name, slug: term.slug };
  });
  if (posts.some((post) => post === null) || terms.some((term) => term === null)) {
    throw new Error("The website posts API returned invalid post or term data.");
  }
  return {
    posts: posts.filter((post): post is WebsitePost => post !== null),
    terms: terms.filter((term): term is WebsitePostTerm => term !== null),
  };
}

export async function getWebsitePost(websiteId: string, postId: string) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/posts/${encodeURIComponent(postId)}`,
  );
  const post =
    payload && typeof payload === "object" && "post" in payload
      ? normalizeWebsitePost(payload.post)
      : null;
  if (!post) throw new Error("The website posts API returned an invalid post.");
  return post;
}

export async function createWebsitePost(websiteId: string, input: WebsitePostInput) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/posts`,
    { method: "POST", body: JSON.stringify(input) },
  );
  const post =
    payload && typeof payload === "object" && "post" in payload
      ? normalizeWebsitePost(payload.post)
      : null;
  if (!post) throw new Error("The website posts API returned an invalid created post.");
  return post;
}

export async function generateWebsitePostDraft(
  websiteId: string,
  input: { title: string; excerpt: string },
): Promise<WebsitePostAIDraft> {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/posts/generate`,
    { method: "POST", body: JSON.stringify(input) },
  );
  if (!payload || typeof payload !== "object" || !("draft" in payload)) {
    throw new Error("The generated post draft response was invalid.");
  }

  const draft = payload.draft;
  if (!draft || typeof draft !== "object" || Array.isArray(draft)) {
    throw new Error("The generated post draft response was invalid.");
  }
  const record = draft as Record<string, unknown>;
  const content = Array.isArray(record.content)
    ? record.content.map(normalizeWebsitePostBlock)
    : null;
  const categories = record.categories;
  const tags = record.tags;
  if (
    typeof record.title !== "string" ||
    typeof record.excerpt !== "string" ||
    typeof record.seo_title !== "string" ||
    typeof record.meta_description !== "string" ||
    typeof record.word_count !== "number" ||
    !Number.isInteger(record.word_count) ||
    typeof record.link_count !== "number" ||
    !Number.isInteger(record.link_count) ||
    !content ||
    content.length === 0 ||
    content.some((block) => block === null) ||
    !Array.isArray(categories) ||
    !categories.every((item) => typeof item === "string") ||
    !Array.isArray(tags) ||
    !tags.every((item) => typeof item === "string")
  ) {
    throw new Error("The generated post draft response was invalid.");
  }

  return {
    title: record.title,
    excerpt: record.excerpt,
    seo_title: record.seo_title,
    meta_description: record.meta_description,
    word_count: record.word_count,
    link_count: record.link_count,
    content: content.filter((block): block is WebsitePostBlock => block !== null),
    categories,
    tags,
  };
}

export async function generateWebsitePostExcerpt(
  websiteId: string,
  input: { title: string; excerpt: string },
): Promise<string> {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/posts/generate-excerpt`,
    { method: "POST", body: JSON.stringify(input) },
  );
  if (
    !payload ||
    typeof payload !== "object" ||
    !("excerpt" in payload) ||
    typeof payload.excerpt !== "string" ||
    !payload.excerpt.trim() ||
    payload.excerpt.length > 600
  ) {
    throw new Error("The generated post excerpt response was invalid.");
  }

  return payload.excerpt;
}

export async function generateWebsitePostSEOField(
  websiteId: string,
  input: {
    field: "seo_title" | "meta_description" | "focus_keyword";
    title: string;
    excerpt: string;
    current_value: string;
  },
): Promise<string> {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/posts/generate-field`,
    { method: "POST", body: JSON.stringify(input) },
  );
  if (
    !payload ||
    typeof payload !== "object" ||
    !("value" in payload) ||
    typeof payload.value !== "string" ||
    !payload.value.trim() ||
    payload.value.length >
      (input.field === "seo_title" ? 200 : input.field === "focus_keyword" ? 100 : 1000)
  ) {
    throw new Error("The generated SEO field response was invalid.");
  }

  return payload.value;
}

export async function updateWebsitePost(
  websiteId: string,
  postId: string,
  input: WebsitePostInput,
) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/posts/${encodeURIComponent(postId)}`,
    { method: "PUT", body: JSON.stringify(input) },
  );
  const post =
    payload && typeof payload === "object" && "post" in payload
      ? normalizeWebsitePost(payload.post)
      : null;
  if (!post) throw new Error("The website posts API returned an invalid updated post.");
  return post;
}

export async function deleteWebsitePost(websiteId: string, postId: string) {
  return request<{ message?: string }>(
    `/websites/${encodeURIComponent(websiteId)}/posts/${encodeURIComponent(postId)}`,
    { method: "DELETE" },
  );
}

export async function getWebsitePostComments(websiteId: string) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/posts/comments`,
  );
  const comments =
    payload && typeof payload === "object" && "comments" in payload
      ? payload.comments
      : null;
  if (!Array.isArray(comments)) {
    throw new Error("The website comments API must return a comments list.");
  }
  const normalized = comments.map(normalizeWebsitePostComment);
  if (normalized.some((comment) => comment === null)) {
    throw new Error("The website comments API returned an invalid comment.");
  }
  return normalized.filter((comment): comment is WebsitePostComment => comment !== null);
}

export async function moderateWebsitePostComment(
  websiteId: string,
  commentId: string,
  status: WebsitePostComment["status"],
) {
  return request<{ status: WebsitePostComment["status"] }>(
    `/websites/${encodeURIComponent(websiteId)}/posts/comments/${encodeURIComponent(commentId)}`,
    { method: "PATCH", body: JSON.stringify({ status }) },
  );
}

export async function deleteWebsitePostComment(websiteId: string, commentId: string) {
  return request<{ message?: string }>(
    `/websites/${encodeURIComponent(websiteId)}/posts/comments/${encodeURIComponent(commentId)}`,
    { method: "DELETE" },
  );
}

export async function getWebsitePostRevisions(websiteId: string, postId: string) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/posts/${encodeURIComponent(postId)}/revisions`,
  );
  const revisions =
    payload && typeof payload === "object" && "revisions" in payload
      ? payload.revisions
      : null;
  if (!Array.isArray(revisions)) {
    throw new Error("The website post revisions API must return a list.");
  }
  const normalized = revisions.map(normalizeWebsitePostRevision);
  if (normalized.some((revision) => revision === null)) {
    throw new Error("The website post revisions API returned invalid revision data.");
  }
  return normalized.filter((revision): revision is WebsitePostRevision => revision !== null);
}

export async function restoreWebsitePostRevision(
  websiteId: string,
  postId: string,
  revisionId: string,
) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/posts/${encodeURIComponent(postId)}/revisions/${encodeURIComponent(revisionId)}/restore`,
    { method: "POST" },
  );
  const post =
    payload && typeof payload === "object" && "post" in payload
      ? normalizeWebsitePost(payload.post)
      : null;
  if (!post) throw new Error("The website posts API returned an invalid restored post.");
  return post;
}

export async function submitPublicWebsitePostComment(
  host: string,
  slug: string,
  input: { author_name: string; author_email: string; body: string },
) {
  return request<{ message: string }>(
    `/public-websites/blog/${encodeURIComponent(slug)}/comments`,
    {
      method: "POST",
      body: JSON.stringify({ ...input, host }),
    },
  );
}

export async function createWebsitePage(
  websiteId: string,
  input: {
    title: string;
    slug: string;
    path: string;
    content: string;
    status: WebsitePage["status"];
    seo_title?: string | null;
    meta_description?: string | null;
    primary_keyword?: string | null;
    secondary_keywords?: string[] | null;
    featured_image?: string | null;
    canonical_url?: string | null;
    indexable?: boolean;
    open_graph_title?: string | null;
    open_graph_description?: string | null;
    open_graph_image?: string | null;
    twitter_title?: string | null;
    twitter_description?: string | null;
    twitter_image?: string | null;
    schema_markup?: string | null;
  },
) {
  return request<{ page: unknown }>(
    `/websites/${encodeURIComponent(websiteId)}/pages`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
}

export async function updateWebsitePage(
  websiteId: string,
  pageId: string,
  input: {
    title: string;
    slug: string;
    path: string;
    content: string;
    status: WebsitePage["status"];
    seo_title?: string | null;
    meta_description?: string | null;
    primary_keyword?: string | null;
    secondary_keywords?: string[] | null;
    featured_image?: string | null;
    canonical_url?: string | null;
    indexable?: boolean;
    open_graph_title?: string | null;
    open_graph_description?: string | null;
    open_graph_image?: string | null;
    twitter_title?: string | null;
    twitter_description?: string | null;
    twitter_image?: string | null;
    schema_markup?: string | null;
  },
) {
  return request<{ page: unknown }>(
    `/websites/${encodeURIComponent(websiteId)}/pages/${encodeURIComponent(pageId)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
  );
}

export async function deleteWebsitePage(websiteId: string, pageId: string) {
  return request<{ message?: string }>(
    `/websites/${encodeURIComponent(websiteId)}/pages/${encodeURIComponent(pageId)}`,
    { method: "DELETE" },
  );
}

export async function validateWebsitePageSeo(
  websiteId: string,
  pageId: string,
  input: {
    title?: string;
    seo_title: string;
    meta_description: string;
    primary_keyword: string;
    secondary_keywords: string[];
    content: string;
  },
) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/pages/${encodeURIComponent(pageId)}/seo/report`,
    { method: "POST", body: JSON.stringify(input) },
  );
  const report =
    payload && typeof payload === "object" && "report" in payload
      ? normalizeWebsiteSeoReport(payload.report)
      : null;

  if (!report) throw new Error("The SEO API returned an invalid report.");
  return report;
}

export async function generateWebsitePageDraft(
  websiteId: string,
  pageId: string,
  input: {
    brief: string;
    primary_keyword: string;
    secondary_keywords: string[];
  },
) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/pages/${encodeURIComponent(pageId)}/generate`,
    { method: "POST", body: JSON.stringify(input) },
  );
  const response =
    payload && typeof payload === "object"
      ? payload as Record<string, unknown>
      : null;
  const draft = normalizeWebsitePageGenerationDraft(response?.draft);
  const report = normalizeWebsiteSeoReport(response?.report);

  if (!draft || !report) {
    throw new Error("The page generation API returned an invalid response.");
  }

  return { draft, report };
}

export async function generateWebsitePageFieldDraft(
  websiteId: string,
  pageId: string,
  input: {
    field: WebsitePageGenerationField;
    current_value: string;
    content: string;
    field_context?: string;
  },
) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/pages/${encodeURIComponent(pageId)}/generate-field`,
    { method: "POST", body: JSON.stringify(input) },
  );
  if (
    !payload ||
    typeof payload !== "object" ||
    !("value" in payload) ||
    typeof payload.value !== "string" ||
    !payload.value.trim()
  ) {
    throw new Error("The field generation API returned an invalid response.");
  }

  return { value: payload.value };
}

function normalizeWebsiteMedia(value: unknown): WebsiteMedia | null {
  if (!value || typeof value !== "object") return null;
  const media = value as Record<string, unknown>;
  const id = media.id;
  const websiteId = media.websiteId ?? media.website_id;
  const name = media.name ?? media.original_name;
  const title = media.title;
  const altText = media.altText ?? media.alt_text;
  const description = media.description;
  const mimeType = media.mimeType ?? media.mime_type;
  const size = media.size;
  const url = media.url;
  const createdAt = media.createdAt ?? media.created_at;

  if (
    (typeof id !== "string" && typeof id !== "number") ||
    (typeof websiteId !== "string" && typeof websiteId !== "number") ||
    typeof name !== "string" ||
    typeof mimeType !== "string" ||
    typeof size !== "number" ||
    !Number.isFinite(size) ||
    typeof url !== "string" ||
    !url.trim()
  ) {
    return null;
  }

  return {
    id: String(id),
    websiteId: String(websiteId),
    name,
    title: typeof title === "string" && title.trim()
      ? title
      : name.replace(/\.[^.]+$/, ""),
    altText: typeof altText === "string" ? altText : "",
    description: typeof description === "string" ? description : "",
    mimeType,
    size,
    url,
    ...(typeof createdAt === "string" ? { createdAt } : {}),
  };
}

export async function getWebsiteMedia(websiteId: string) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/media`,
  );
  if (!payload || typeof payload !== "object" || !("media" in payload)) {
    throw new Error("The website media API returned an invalid response.");
  }

  const response = payload as { media: unknown; can_manage?: unknown };
  if (!Array.isArray(response.media)) {
    throw new Error("The website media API must return a media list.");
  }
  const media = response.media.map(normalizeWebsiteMedia);
  if (media.some((item) => item === null)) {
    throw new Error("The website media API returned an invalid image.");
  }

  return {
    media: media.filter((item): item is WebsiteMedia => item !== null),
    canManage: response.can_manage === true,
  };
}

export async function uploadWebsiteMedia(websiteId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/media`,
    { method: "POST", body: formData },
  );

  if (!payload || typeof payload !== "object" || !("media" in payload)) {
    throw new Error("The website media API returned an invalid upload response.");
  }
  const media = normalizeWebsiteMedia(payload.media);
  if (!media) {
    throw new Error("The website media API returned invalid image details.");
  }
  return media;
}

export async function updateWebsiteMedia(
  websiteId: string,
  mediaId: string,
  input: { title: string; altText: string; description: string },
) {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/media/${encodeURIComponent(mediaId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        title: input.title,
        alt_text: input.altText,
        description: input.description,
      }),
    },
  );
  if (!payload || typeof payload !== "object" || !("media" in payload)) {
    throw new Error("The website media API returned an invalid update response.");
  }
  const media = normalizeWebsiteMedia(payload.media);
  if (!media) {
    throw new Error("The website media API returned invalid image details.");
  }
  return media;
}

export async function deleteWebsiteMedia(websiteId: string, mediaId: string) {
  return request<{ message?: string }>(
    `/websites/${encodeURIComponent(websiteId)}/media/${encodeURIComponent(mediaId)}`,
    { method: "DELETE" },
  );
}

export async function getPublicWebsiteByHost(host: string, path = "/", pageNumber = 1) {
  const query = new URLSearchParams({ host, path });
  if (pageNumber > 1) query.set("page", String(pageNumber));
  const payload = await request<unknown>(
    `/public-websites?${query.toString()}`,
    { cache: "no-store" },
  );
  if (!payload || typeof payload !== "object" || !("website" in payload)) {
    throw new Error("The public website API returned an invalid response.");
  }
  if (payload.website === null) return null;

  const website = normalizeWebsite(payload.website);
  if (!website) {
    throw new Error("The public website API returned an invalid website.");
  }
  const page =
    "page" in payload && payload.page !== null
      ? normalizeWebsitePage(payload.page)
      : null;
  if ("page" in payload && payload.page !== null && !page) {
    throw new Error("The public website API returned an invalid page.");
  }

  const rawWebsite = payload.website as Record<string, unknown>;
  const rawDesign = rawWebsite.design;
  const rawLayout = "layout" in payload ? payload.layout : null;
  const design =
    rawDesign && typeof rawDesign === "object" && "theme" in rawDesign
      ? rawDesign as PublicWebsiteDesign
      : null;
  const layout =
    rawLayout && typeof rawLayout === "object" &&
    "header" in rawLayout && "footer" in rawLayout
      ? rawLayout as PublicWebsiteLayout
      : null;

  let blog: PublicWebsiteBlog | null = null;
  if ("blog" in payload && payload.blog !== null) {
    if (!payload.blog || typeof payload.blog !== "object" || Array.isArray(payload.blog)) {
      throw new Error("The public website API returned invalid blog data.");
    }
    const rawBlog = payload.blog as Record<string, unknown>;
    if (rawBlog.mode === "listing" && Array.isArray(rawBlog.posts)) {
      const posts = rawBlog.posts.map(normalizeWebsitePost);
      const rawPagination = rawBlog.pagination;
      if (
        posts.some((post) => post === null) ||
        !rawPagination || typeof rawPagination !== "object" || Array.isArray(rawPagination)
      ) {
        throw new Error("The public website API returned invalid blog listing data.");
      }
      const pagination = rawPagination as Record<string, unknown>;
      if (
        typeof pagination.current_page !== "number" ||
        typeof pagination.last_page !== "number" ||
        typeof pagination.has_more !== "boolean"
      ) {
        throw new Error("The public website API returned invalid blog pagination.");
      }
      blog = {
        mode: "listing",
        posts: posts.filter((post): post is WebsitePost => post !== null),
        pagination: {
          currentPage: pagination.current_page,
          lastPage: pagination.last_page,
          hasMore: pagination.has_more,
        },
      };
    } else if (rawBlog.mode === "post" && ("post" in rawBlog)) {
      const rawPost = rawBlog.post;
      const post = rawPost === null ? null : normalizeWebsitePost(rawPost);
      if (rawPost !== null && !post) {
        throw new Error("The public website API returned an invalid blog post.");
      }
      let comments: NonNullable<PublicWebsiteBlog["comments"]> | undefined;
      if (rawPost && typeof rawPost === "object" && "comments" in rawPost) {
        const rawComments = (rawPost as Record<string, unknown>).comments;
        if (!Array.isArray(rawComments)) {
          throw new Error("The public website API returned invalid blog comments.");
        }
        const normalizedComments = rawComments.map((value) => {
          if (!value || typeof value !== "object" || Array.isArray(value)) return null;
          const comment = value as Record<string, unknown>;
          const id = comment.id;
          const authorName = comment.authorName ?? comment.author_name;
          const createdAt = comment.createdAt ?? comment.created_at;
          if (
            (typeof id !== "string" && typeof id !== "number") ||
            typeof authorName !== "string" ||
            typeof comment.body !== "string"
          ) {
            return null;
          }
          return {
            id: String(id),
            authorName,
            body: comment.body,
            createdAt: typeof createdAt === "string" ? createdAt : null,
          };
        });
        if (normalizedComments.some((comment) => comment === null)) {
          throw new Error("The public website API returned an invalid blog comment.");
        }
        comments = normalizedComments.filter(
          (comment): comment is NonNullable<PublicWebsiteBlog["comments"]>[number] =>
            comment !== null,
        );
      }
      blog = {
        mode: "post",
        post,
        ...(comments ? { comments } : {}),
      };
    } else {
      throw new Error("The public website API returned an unknown blog response.");
    }
  }

  return { website, page, design, layout, blog };
}

export async function createWebsite(input: {
  name: string;
  url: string;
  category: string;
  description?: string;
}) {
  const payload = await request<unknown>("/websites", {
    method: "POST",
    body: JSON.stringify(input),
  });
  const websitePayload =
    payload && typeof payload === "object" && "website" in payload
      ? payload.website
      : null;
  const website = normalizeWebsite(websitePayload);
  if (!website) {
    throw new Error("The websites API returned an invalid created website.");
  }
  return website;
}

export async function updateWebsite(
  websiteId: string,
  input: {
    name: string;
    url: string;
    category: string;
    description?: string;
  },
) {
  return request<unknown>(`/websites/${encodeURIComponent(websiteId)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function getWebsiteCreationStatus(websiteId: string): Promise<WebsiteCreationStatus> {
  const payload = await request<unknown>(
    `/websites/${encodeURIComponent(websiteId)}/creation-status`,
  );
  if (!payload || typeof payload !== "object") {
    throw new Error("The websites API returned an invalid creation status.");
  }

  const status = "status" in payload ? payload.status : undefined;
  const endsAt = "endsAt" in payload ? payload.endsAt : undefined;
  const remainingSeconds =
    "remainingSeconds" in payload ? payload.remainingSeconds : undefined;
  if (
    (status !== "creating" && status !== "ready") ||
    (endsAt !== null && typeof endsAt !== "string") ||
    typeof remainingSeconds !== "number" ||
    !Number.isFinite(remainingSeconds) ||
    remainingSeconds < 0
  ) {
    throw new Error("The websites API returned an invalid creation status.");
  }

  return {
    status,
    endsAt,
    remainingSeconds: Math.floor(remainingSeconds),
  };
}

export async function signOutFromApi() {
  await request<unknown>("/logout", { method: "POST" });
}
