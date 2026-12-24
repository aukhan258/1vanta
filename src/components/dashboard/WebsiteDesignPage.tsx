"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  LoaderCircle,
  Newspaper,
  Palette,
  Plus,
  Save,
  SwatchBook,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import FooterTemplatePreview from "@/components/dashboard/FooterTemplatePreview";
import HeaderTemplatePreview from "@/components/dashboard/HeaderTemplatePreview";
import WebsiteMediaImagePicker from "@/components/dashboard/WebsiteMediaImagePicker";
import WebsiteCustomCodePanel from "@/components/dashboard/WebsiteCustomCodePanel";
import {
  getWebsitePages,
  getWebsiteDesign,
  updateWebsiteDesign,
  defaultWebsiteSinglePostTemplate,
  type HeaderSpacing,
  type WebsiteSinglePostSection,
  type WebsiteFooterOverrides,
  type WebsiteFooterSocialLinks,
  type WebsiteHeaderOverrides,
  type WebsiteDesignResponse,
  type WebsitePage,
  type WebsiteSinglePostTemplate,
  websiteSinglePostSections,
} from "@/lib/auth-api";
import {
  websiteCustomCodeStorageKey,
  type WebsiteCustomCodeEntry,
} from "@/lib/website-custom-code";

const colorFields = [
  { key: "primaryColor", label: "Primary color" },
  { key: "secondaryColor", label: "Secondary color" },
  { key: "accentColor", label: "Accent color" },
  { key: "backgroundColor", label: "Background color" },
  { key: "surfaceColor", label: "Surface color" },
  { key: "textColor", label: "Text color" },
  { key: "headingColor", label: "Heading color" },
  { key: "linkColor", label: "Link color" },
  { key: "buttonColor", label: "Button color" },
] as const;

const headerColorFields = [
  { key: "backgroundColor", label: "Header background" },
  { key: "textColor", label: "Header text" },
  { key: "linkColor", label: "Navigation links" },
  { key: "buttonColor", label: "Action button" },
  { key: "buttonTextColor", label: "Button text" },
] as const;

const footerColorFields = [
  { key: "backgroundColor", label: "Footer background" },
  { key: "textColor", label: "Footer text" },
  { key: "linkColor", label: "Footer links" },
] as const;

const footerColorDefaults = {
  backgroundColor: "#172e2a",
  textColor: "#eaf3f0",
  linkColor: "#b7dfd2",
} as const;

const footerSocialPlatforms = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "youtube", label: "YouTube" },
  { key: "tiktok", label: "TikTok" },
] as const;

const spacingDirections: Array<{ key: keyof HeaderSpacing; label: string }> = [
  { key: "top", label: "Top" },
  { key: "right", label: "Right" },
  { key: "bottom", label: "Bottom" },
  { key: "left", label: "Left" },
];

type WebsiteDesignDraft = {
  theme_preset_id: number | null;
  header_template_id: number | null;
  footer_template_id: number | null;
  color_overrides: Record<string, string>;
  header_overrides: WebsiteHeaderOverrides;
  footer_overrides: WebsiteFooterOverrides;
  header_menu: Array<{ page_id: number; label: string }>;
  footer_menu: Array<{ page_id: number; label: string }>;
  single_post_template: WebsiteSinglePostTemplate;
};

export type WebsiteDesignSection = "all" | "theme" | "header" | "footer" | "single-post";

function getColor(
  configuration: Record<string, unknown> | undefined,
  key: string,
  fallback: string,
) {
  const value = configuration?.[key];
  return typeof value === "string" && /^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(value)
    ? value
    : fallback;
}

function getNumber(
  configuration: Record<string, unknown> | undefined,
  key: string,
  fallback: number,
) {
  const value = configuration?.[key];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function getSpacing(
  configuration: Record<string, unknown> | undefined,
  key: string,
): HeaderSpacing {
  const value = configuration?.[key];
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }
  const spacing = value as Partial<HeaderSpacing>;
  return {
    top: typeof spacing.top === "number" ? spacing.top : 0,
    right: typeof spacing.right === "number" ? spacing.right : 0,
    bottom: typeof spacing.bottom === "number" ? spacing.bottom : 0,
    left: typeof spacing.left === "number" ? spacing.left : 0,
  };
}

function getFooterSocialLinks(value: unknown): WebsiteFooterSocialLinks {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const record = value as Record<string, unknown>;
  const links: WebsiteFooterSocialLinks = {};
  for (const { key } of footerSocialPlatforms) {
    if (typeof record[key] === "string") links[key] = record[key];
  }
  return links;
}

function getSinglePostTemplate(value: WebsiteSinglePostTemplate | undefined): WebsiteSinglePostTemplate {
  return {
    sections: value?.sections ?? defaultWebsiteSinglePostTemplate.sections,
    title_banner: {
      ...defaultWebsiteSinglePostTemplate.title_banner,
      ...value?.title_banner,
    },
  };
}

function WebsiteDesignPreview({
  data,
  draft,
}: {
  data: WebsiteDesignResponse;
  draft: WebsiteDesignDraft;
}) {
  const theme = data.options.themes.find(
    (option) => option.id === draft.theme_preset_id,
  );
  const header = data.options.headers.find(
    (option) => option.id === draft.header_template_id,
  );
  const footer = data.options.footers.find(
    (option) => option.id === draft.footer_template_id,
  );
  const footerConfiguration = {
    ...footer?.configuration,
    ...draft.footer_overrides,
  };
  const footerLayout = footerConfiguration.layout === "two-columns"
    ? "two"
    : footerConfiguration.layout === "four-columns"
      ? "four"
      : "three";
  const colors = {
    ...theme?.configuration,
    ...draft.color_overrides,
  };
  const headerConfiguration = {
    ...header?.configuration,
    ...draft.header_overrides,
  };
  const logoUrl = typeof headerConfiguration.logoUrl === "string"
    ? headerConfiguration.logoUrl
    : "";
  const showLogo = headerConfiguration.showLogo !== false;
  const logoWidth = getNumber(headerConfiguration, "logoWidth", 36);
  const logoHeight = getNumber(headerConfiguration, "logoHeight", 36);
  const logoMargin = getSpacing(headerConfiguration, "logoMargin");
  const logoPadding = getSpacing(headerConfiguration, "logoPadding");
  let footerCopyrightTemplate = typeof footerConfiguration.copyrightTemplate === "string"
    ? footerConfiguration.copyrightTemplate
    : "© {CURRENT_YEAR} {WEBSITE_NAME}. All Rights Reserved. | Powered by 1Vanta";
  if (footerConfiguration.showPoweredBy === false) {
    footerCopyrightTemplate = footerCopyrightTemplate.replace(/\s*\|\s*Powered by 1Vanta/gi, "");
  }
  const footerCopyright = footerCopyrightTemplate
    .replaceAll("{CURRENT_YEAR}", String(new Date().getFullYear()))
    .replaceAll("{WEBSITE_NAME}", "Website name");
  const spacingCss = (spacing: HeaderSpacing) =>
    `${spacing.top}px ${spacing.right}px ${spacing.bottom}px ${spacing.left}px`;
  const style = {
    "--design-background": getColor(colors, "backgroundColor", "#ffffff"),
    "--design-surface": getColor(colors, "surfaceColor", "#f7f9f8"),
    "--design-text": getColor(colors, "textColor", "#1c302c"),
    "--design-heading": getColor(colors, "headingColor", "#1c302c"),
    "--design-primary": getColor(colors, "primaryColor", "#157e70"),
    "--design-link": getColor(colors, "linkColor", "#157e70"),
    "--design-footer": getColor(
      footerConfiguration,
      "backgroundColor",
      "#172e2a",
    ),
    "--design-footer-text": getColor(
      footerConfiguration,
      "textColor",
      "#eaf3f0",
    ),
    "--design-footer-link": getColor(
      footerConfiguration,
      "linkColor",
      "#b7dfd2",
    ),
    "--design-header": getColor(
      headerConfiguration,
      "backgroundColor",
      "#ffffff",
    ),
    "--design-header-text": getColor(
      headerConfiguration,
      "textColor",
      "#1c302c",
    ),
    "--design-header-link": getColor(
      headerConfiguration,
      "linkColor",
      "#157e70",
    ),
    "--design-header-button": getColor(
      headerConfiguration,
      "buttonColor",
      "#157e70",
    ),
    "--design-header-button-text": getColor(
      headerConfiguration,
      "buttonTextColor",
      "#ffffff",
    ),
    "--design-logo-width": `${logoWidth}px`,
    "--design-logo-height": `${logoHeight}px`,
    "--design-logo-margin": spacingCss(logoMargin),
    "--design-logo-padding": spacingCss(logoPadding),
  } as CSSProperties;

  return (
    <div className="website-design-preview" style={style}>
      <header className={`website-design-preview-header website-design-preview-header-${String(header?.configuration.layout ?? "logo-left-navigation-right")}`}>
        <div className="website-design-preview-brand">
          {showLogo && (logoUrl
            ? <Image alt="" className="website-design-preview-logo-image" height={logoHeight} src={logoUrl} unoptimized width={logoWidth} />
            : <span aria-hidden="true" className="website-design-preview-logo-mark">1</span>)}
          <strong>Website name</strong>
        </div>
        <nav aria-label="Preview navigation">
          {(draft.header_menu.length > 0
            ? draft.header_menu.map((item) => item.label)
            : ["Home", "About", "Contact"]
          ).map((label, index) => <span key={`${label}-${index}`}>{label}</span>)}
        </nav>
      </header>
      <main>
        <span>{theme?.name ?? "Choose a theme"}</span>
        <h3>A website that feels like yours</h3>
        <p>Your selected theme, header and footer are previewed here.</p>
        <button type="button">Primary action</button>
      </main>
      <footer className="website-design-preview-footer">
        <div className={`website-design-preview-footer-columns website-design-preview-footer-${footerLayout}`}>
          <strong>{header?.name ?? "Header"}</strong>
          <strong>{footer?.name ?? "Footer"}</strong>
          {footerConfiguration.contactSection !== false && <span>Contact information</span>}
          {footerConfiguration.socialSection === true && <span>Social media</span>}
        </div>
        <span>{footerCopyright}</span>
      </footer>
    </div>
  );
}

function SinglePostTemplatePreview({
  sections,
  titleBanner,
  style,
}: {
  sections: WebsiteSinglePostSection[];
  titleBanner: WebsiteSinglePostTemplate["title_banner"];
  style: CSSProperties;
}) {
  const sidebarSections = new Set<WebsiteSinglePostSection>(["metadata", "categories", "tags"]);
  const renderSection = (section: WebsiteSinglePostSection) => {
    switch (section) {
      case "title":
        return (
          <header
            className={`website-single-post-preview-title-banner${titleBanner.background_image ? " has-background-image" : ""}`}
            key={section}
            style={{
              "--single-post-title-background": titleBanner.background_color,
              "--single-post-title-text": titleBanner.text_color,
              "--single-post-title-padding": `${titleBanner.vertical_padding}px`,
              "--single-post-title-overlay-color": titleBanner.overlay_color ?? "#000000",
              "--single-post-title-overlay-opacity": (titleBanner.overlay_opacity ?? 45) / 100,
            } as CSSProperties}
          >
            {titleBanner.background_image && (
              <Image
                alt=""
                className="website-single-post-preview-title-image"
                fill
                sizes="800px"
                src={titleBanner.background_image}
                unoptimized
              />
            )}
            <h2>A sample blog post title</h2>
          </header>
        );
      case "metadata":
        return <section className="website-single-post-preview-sidebar-section" key={section}><h3>Post details</h3><p className="website-single-post-preview-meta">By Alex Morgan · December 16, 2026</p></section>;
      case "excerpt":
        return <p className="website-single-post-preview-excerpt" key={section}>A short introduction that helps readers understand what this article is about.</p>;
      case "categories":
        return <section className="website-single-post-preview-sidebar-section" key={section}><h3>Categories</h3><div className="website-single-post-preview-terms"><span>Guides</span><span>News</span></div></section>;
      case "content":
        return <div className="website-single-post-preview-content" key={section}><h3>Inside this article</h3><p>Your post content will appear here, with its headings, paragraphs, images, and links.</p><p>Readers can follow the full article in this section.</p></div>;
      case "tags":
        return <section className="website-single-post-preview-sidebar-section" key={section}><h3>Tags</h3><div className="website-single-post-preview-tags">#updates&nbsp;&nbsp; #ideas</div></section>;
      case "comments":
        return <section className="website-single-post-preview-comments" key={section}><strong>Comments</strong><p>Approved reader comments appear here.</p></section>;
      case "comment_form":
        return <div className="website-single-post-preview-comment-form" key={section}><strong>Leave a comment</strong><span>Name · Email · Comment</span></div>;
      case "back_link":
        return <p className="website-single-post-preview-back" key={section}>← Back to all articles</p>;
    }
  };
  const hasSidebar = sections.some((section) => sidebarSections.has(section));

  return (
    <article className="website-single-post-preview" style={style}>
      {sections.filter((section) => section === "title").map(renderSection)}
      <div className={`website-single-post-preview-layout${hasSidebar ? " has-sidebar" : ""}`}>
        <div className="website-single-post-preview-main">
          {sections
            .filter((section) => section !== "title" && !sidebarSections.has(section))
            .map(renderSection)}
        </div>
        {hasSidebar && (
          <aside className="website-single-post-preview-sidebar" aria-label="Post details">
            {sections.filter((section) => sidebarSections.has(section)).map(renderSection)}
          </aside>
        )}
      </div>
    </article>
  );
}

export default function WebsiteDesignPage({
  websiteId,
  section = "all",
}: {
  websiteId: string;
  section?: WebsiteDesignSection;
}) {
  const [data, setData] = useState<WebsiteDesignResponse | null>(null);
  const [draft, setDraft] = useState<WebsiteDesignDraft | null>(null);
  const [pages, setPages] = useState<WebsitePage[]>([]);
  const [selectedMenuPage, setSelectedMenuPage] = useState("");
  const [selectedFooterMenuPage, setSelectedFooterMenuPage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const loadDesign = useCallback(async (isActive: () => boolean = () => true) => {
    setError(null);
    const [response, websitePages] = await Promise.all([
      getWebsiteDesign(websiteId),
      section === "all" || section === "header" || section === "footer"
        ? getWebsitePages(websiteId)
        : Promise.resolve([] as WebsitePage[]),
    ]);
    if (!isActive()) return;
    setData(response);
    setPages(websitePages.filter((page) => page.status === "published"));
    setDraft({
      theme_preset_id: response.design.theme_preset_id,
      header_template_id: response.design.header_template_id,
      footer_template_id: response.design.footer_template_id,
      color_overrides: response.design.color_overrides ?? {},
      header_overrides: response.design.header_overrides ?? {},
      footer_overrides: response.design.footer_overrides ?? {},
      single_post_template: getSinglePostTemplate(response.design.single_post_template),
      header_menu: (response.design.header_menu ?? []).map(({ page_id, label }) => ({
        page_id,
        label,
      })),
      footer_menu: (response.design.footer_menu ?? []).map(({ page_id, label }) => ({
        page_id,
        label,
      })),
    });
  }, [section, websiteId]);

  useEffect(() => {
    let active = true;
    void Promise.all([
      getWebsiteDesign(websiteId),
      section === "all" || section === "header" || section === "footer"
        ? getWebsitePages(websiteId)
        : Promise.resolve([] as WebsitePage[]),
    ])
      .then(([response, websitePages]) => {
        if (!active) return;
        setData(response);
        setPages(websitePages.filter((page) => page.status === "published"));
        setDraft({
          theme_preset_id: response.design.theme_preset_id,
          header_template_id: response.design.header_template_id,
          footer_template_id: response.design.footer_template_id,
          color_overrides: response.design.color_overrides ?? {},
          header_overrides: response.design.header_overrides ?? {},
          footer_overrides: response.design.footer_overrides ?? {},
          single_post_template: getSinglePostTemplate(response.design.single_post_template),
          header_menu: (response.design.header_menu ?? []).map(({ page_id, label }) => ({
            page_id,
            label,
          })),
          footer_menu: (response.design.footer_menu ?? []).map(({ page_id, label }) => ({
            page_id,
            label,
          })),
        });
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Could not load website design.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [section, websiteId]);

  const selectedTheme = data?.options.themes.find(
    (theme) => theme.id === draft?.theme_preset_id,
  );
  const selectedHeader = data?.options.headers.find(
    (header) => header.id === draft?.header_template_id,
  );
  const selectedFooter = data?.options.footers.find(
    (footer) => footer.id === draft?.footer_template_id,
  );
  const effectiveHeaderConfiguration = {
    ...selectedHeader?.configuration,
    ...draft?.header_overrides,
  };
  const effectiveFooterConfiguration = {
    ...selectedFooter?.configuration,
    ...draft?.footer_overrides,
  };
  function headerSetting(key: string, fallback?: unknown) {
    if (
      draft &&
      Object.prototype.hasOwnProperty.call(draft.header_overrides, key)
    ) {
      return draft.header_overrides[key];
    }
    return selectedHeader?.configuration[key] ?? fallback;
  }

  const currentColors = useMemo(
    () => ({ ...selectedTheme?.configuration, ...draft?.color_overrides }),
    [draft?.color_overrides, selectedTheme?.configuration],
  );
  const logoUrlSetting = headerSetting("logoUrl", "");
  const hasDefaults = Boolean(data && draft && (
    draft.theme_preset_id !== data.design.theme_preset_id ||
    draft.header_template_id !== data.design.header_template_id ||
    draft.footer_template_id !== data.design.footer_template_id ||
    JSON.stringify(draft.color_overrides) !== JSON.stringify(data.design.color_overrides ?? {}) ||
    JSON.stringify(draft.header_overrides) !== JSON.stringify(data.design.header_overrides ?? {}) ||
    JSON.stringify(draft.footer_overrides) !== JSON.stringify(data.design.footer_overrides ?? {}) ||
    JSON.stringify(draft.single_post_template) !== JSON.stringify(
      getSinglePostTemplate(data.design.single_post_template),
    ) ||
    JSON.stringify(draft.header_menu) !== JSON.stringify(
      (data.design.header_menu ?? []).map(({ page_id, label }) => ({ page_id, label })),
    ) ||
    JSON.stringify(draft.footer_menu) !== JSON.stringify(
      (data.design.footer_menu ?? []).map(({ page_id, label }) => ({ page_id, label })),
    )
  ));
  const showTheme = section === "all" || section === "theme";
  const showHeader = section === "all" || section === "header";
  const showFooter = section === "all" || section === "footer";
  const showSinglePost = section === "single-post";
  const pageTitle = section === "all"
    ? "Design & branding"
    : section === "theme"
      ? "Theme"
      : section === "header"
        ? "Header"
        : section === "footer"
          ? "Footer"
          : "Single Post";
  const pageDescription = section === "theme"
    ? "Choose a theme preset and customize the colors for this website."
    : section === "header"
      ? "Choose a master header, customize its colors, and build this website’s page menu."
      : section === "footer"
        ? "Choose a master footer, customize its menu and content, and keep the original template unchanged."
        : section === "single-post"
          ? "Arrange the sections on every published post and preview the layout as you edit."
        : "Choose global templates, then adjust this website’s colors without changing the original presets.";

  function changeTheme(value: string) {
    if (!draft) return;
    setDraft({
      ...draft,
      theme_preset_id: value ? Number(value) : null,
      color_overrides: {},
    });
    setSavedMessage(null);
  }

  function changeColor(key: string, value: string) {
    if (!draft) return;
    const themeColor = selectedTheme?.configuration[key];
    const nextOverrides = { ...draft.color_overrides };
    if (value === themeColor) delete nextOverrides[key];
    else nextOverrides[key] = value;
    setDraft({ ...draft, color_overrides: nextOverrides });
    setSavedMessage(null);
  }

  function changeHeaderColor(key: string, value: string) {
    setHeaderOverride(key, value);
  }

  function changeFooterColor(key: keyof typeof footerColorDefaults, value: string) {
    setFooterOverride(key, value, footerColorDefaults[key]);
  }

  function footerSetting(key: string, fallback?: unknown) {
    if (
      draft &&
      Object.prototype.hasOwnProperty.call(draft.footer_overrides, key)
    ) {
      return draft.footer_overrides[key];
    }
    return selectedFooter?.configuration[key] ?? fallback;
  }

  function footerTextSetting(key: string, fallback = "") {
    const value = footerSetting(key, fallback);
    return typeof value === "string" ? value : fallback;
  }

  function setFooterOverride(
    key: string,
    value: string | number | boolean | HeaderSpacing | WebsiteFooterOverrides["socialLinks"] | null,
    fallback?: unknown,
  ) {
    if (!draft) return;
    const templateValue = selectedFooter?.configuration[key];
    const nextOverrides = { ...draft.footer_overrides };
    const resetValue = templateValue ?? fallback;
    if (
      JSON.stringify(value) === JSON.stringify(resetValue) ||
      (value === null && resetValue === undefined)
    ) {
      delete nextOverrides[key];
    }
    else {
      nextOverrides[key] = value;
    }
    setDraft({ ...draft, footer_overrides: nextOverrides });
    setSavedMessage(null);
  }

  function changeFooterSpacing(
    key: "logoMargin" | "logoPadding",
    direction: keyof HeaderSpacing,
    value: number,
  ) {
    if (!Number.isFinite(value)) return;
    const spacing = getSpacing(effectiveFooterConfiguration, key);
    setFooterOverride(key, { ...spacing, [direction]: value });
  }

  function changeFooterSocialLink(platform: keyof WebsiteFooterSocialLinks, value: string) {
    const socialLinks = getFooterSocialLinks(footerSetting("socialLinks"));
    setFooterOverride("socialLinks", {
      ...socialLinks,
      [platform]: value.trim() || null,
    });
  }

  function setHeaderOverride(
    key: string,
    value: string | number | boolean | null | HeaderSpacing,
  ) {
    if (!draft) return;
    const templateValue = selectedHeader?.configuration[key];
    const nextOverrides = { ...draft.header_overrides };
    if (
      JSON.stringify(value) === JSON.stringify(templateValue) ||
      (value === null && templateValue === undefined)
    ) {
      delete nextOverrides[key];
    }
    else nextOverrides[key] = value;
    setDraft({ ...draft, header_overrides: nextOverrides });
    setSavedMessage(null);
  }

  function changeLogoSpacing(
    key: "logoMargin" | "logoPadding",
    direction: keyof HeaderSpacing,
    value: number,
  ) {
    if (!Number.isFinite(value)) return;
    const spacing = getSpacing(effectiveHeaderConfiguration, key);
    setHeaderOverride(key, { ...spacing, [direction]: value });
  }

  function addMenuPage() {
    if (!draft || !selectedMenuPage) return;
    const page = pages.find((item) => item.id === selectedMenuPage);
    if (!page) return;
    setDraft({
      ...draft,
      header_menu: [...draft.header_menu, { page_id: Number(page.id), label: page.title }],
    });
    setSelectedMenuPage("");
    setSavedMessage(null);
  }

  function updateMenuItem(index: number, patch: Partial<{ label: string }>) {
    if (!draft) return;
    setDraft({
      ...draft,
      header_menu: draft.header_menu.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    });
    setSavedMessage(null);
  }

  function moveMenuItem(index: number, offset: -1 | 1) {
    if (!draft) return;
    const nextIndex = index + offset;
    if (nextIndex < 0 || nextIndex >= draft.header_menu.length) return;
    const headerMenu = [...draft.header_menu];
    [headerMenu[index], headerMenu[nextIndex]] = [headerMenu[nextIndex], headerMenu[index]];
    setDraft({ ...draft, header_menu: headerMenu });
    setSavedMessage(null);
  }

  function addFooterMenuPage() {
    if (!draft || !selectedFooterMenuPage) return;
    const page = pages.find((item) => item.id === selectedFooterMenuPage);
    if (!page) return;
    setDraft({
      ...draft,
      footer_menu: [...draft.footer_menu, { page_id: Number(page.id), label: page.title }],
    });
    setSelectedFooterMenuPage("");
    setSavedMessage(null);
  }

  function updateFooterMenuItem(index: number, label: string) {
    if (!draft) return;
    setDraft({
      ...draft,
      footer_menu: draft.footer_menu.map((item, itemIndex) =>
        itemIndex === index ? { ...item, label } : item,
      ),
    });
    setSavedMessage(null);
  }

  function moveFooterMenuItem(index: number, offset: -1 | 1) {
    if (!draft) return;
    const nextIndex = index + offset;
    if (nextIndex < 0 || nextIndex >= draft.footer_menu.length) return;
    const footerMenu = [...draft.footer_menu];
    [footerMenu[index], footerMenu[nextIndex]] = [footerMenu[nextIndex], footerMenu[index]];
    setDraft({ ...draft, footer_menu: footerMenu });
    setSavedMessage(null);
  }

  function setSinglePostSections(sections: WebsiteSinglePostSection[]) {
    if (!draft) return;
    setDraft({
      ...draft,
      single_post_template: { ...draft.single_post_template, sections },
    });
    setSavedMessage(null);
  }

  function changeSinglePostTitleBanner<Key extends keyof WebsiteSinglePostTemplate["title_banner"]>(
    key: Key,
    value: WebsiteSinglePostTemplate["title_banner"][Key],
  ) {
    if (!draft) return;
    setDraft({
      ...draft,
      single_post_template: {
        ...draft.single_post_template,
        title_banner: {
          ...draft.single_post_template.title_banner,
          [key]: value,
        },
      },
    });
    setSavedMessage(null);
  }

  function moveSinglePostSection(index: number, offset: -1 | 1) {
    if (!draft) return;
    const sections = [...draft.single_post_template.sections];
    const nextIndex = index + offset;
    if (nextIndex < 0 || nextIndex >= sections.length) return;
    [sections[index], sections[nextIndex]] = [sections[nextIndex], sections[index]];
    setSinglePostSections(sections);
  }

  function addSinglePostSection(section: WebsiteSinglePostSection) {
    if (!draft || draft.single_post_template.sections.includes(section)) return;
    setSinglePostSections([...draft.single_post_template.sections, section]);
  }

  function hideSinglePostSection(section: WebsiteSinglePostSection) {
    if (!draft || section === "title" || section === "content") return;
    setSinglePostSections(draft.single_post_template.sections.filter((item) => item !== section));
  }

  async function saveDesign() {
    if (!draft) return;
    setIsSaving(true);
    setError(null);
    setSavedMessage(null);
    try {
      await updateWebsiteDesign(websiteId, draft);
      await loadDesign();
      setSavedMessage("Website design saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save website design.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <div className="website-detail-state" role="status"><LoaderCircle className="website-creation-spinner" size={18} /> Loading website design…</div>;
  }

  if (!data || !draft) {
    return (
      <div className="website-detail-state website-detail-error" role="alert">
        <p>{error ?? "Website design is unavailable."}</p>
        <button className="secondary-button" onClick={() => {
          setIsLoading(true);
          void loadDesign().catch((loadError: unknown) => {
            setError(loadError instanceof Error ? loadError.message : "Could not load website design.");
          }).finally(() => setIsLoading(false));
        }} type="button">Try again</button>
      </div>
    );
  }

  return (
    <div className="dashboard-page website-design-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow page-eyebrow"><span className="eyebrow-dot" /> WEBSITE APPEARANCE</div>
          <h1>{pageTitle}</h1>
          <p>{pageDescription}</p>
        </div>
        <button className="primary-button heading-action" disabled={isSaving || !hasDefaults} onClick={() => void saveDesign()} type="button">
          {isSaving ? <LoaderCircle className="website-creation-spinner" size={15} /> : <Save size={15} />}
          {isSaving ? "Saving…" : "Save design"}
        </button>
      </div>

      {error && <div className="website-design-message is-error" role="alert">{error}</div>}
      {savedMessage && <div className="website-design-message is-success" role="status"><Check size={15} /> {savedMessage}</div>}
      <div className={`website-design-layout${section === "header" ? " website-header-editor-layout" : section === "footer" ? " website-footer-editor-layout" : showSinglePost ? " website-single-post-editor-layout" : ""}`}>
        <div className="website-design-controls">
          {(showTheme || showHeader || showFooter) && (
            <section className={`content-card website-design-card${section === "header" ? " website-header-template-list-card" : section === "footer" ? " website-footer-template-list-card" : ""}`}>
              <header><span className="website-design-icon"><SwatchBook size={17} /></span><span><strong>{section === "all" ? "Master templates" : `${pageTitle} template`}</strong><small>Pick an active design managed by your System Owner.</small></span></header>
              {showTheme && (
                <label>
                  Theme preset
                  <select onChange={(event) => changeTheme(event.target.value)} value={draft.theme_preset_id ?? ""}>
                    {data.options.themes.map((theme) => <option key={theme.id} value={theme.id}>{theme.name}{theme.is_default ? " (Default)" : ""}</option>)}
                  </select>
                </label>
              )}
              {showHeader && (
                <div>
                  <span className="website-design-field-label">Choose a header template</span>
                  <div className="website-header-template-grid">
                    {data.options.headers.map((header) => {
                      const isSelected = draft.header_template_id === header.id;
                      return (
                        <button
                          aria-pressed={isSelected}
                          className={`website-header-template${isSelected ? " is-selected" : ""}`}
                          key={header.id}
                          onClick={() => {
                            setDraft({
                              ...draft,
                              header_template_id: header.id,
                              header_overrides: isSelected
                                ? draft.header_overrides
                                : typeof draft.header_overrides[websiteCustomCodeStorageKey] === "string"
                                  ? {
                                      [websiteCustomCodeStorageKey]:
                                        draft.header_overrides[websiteCustomCodeStorageKey],
                                    }
                                  : {},
                            });
                            setSavedMessage(null);
                          }}
                          type="button"
                        >
                          <span className="website-header-template-preview">
                            <HeaderTemplatePreview configuration={header.configuration} />
                          </span>
                          <span className="website-header-template-meta">
                            <strong>{header.name}</strong>
                            <span className="website-header-template-badges">
                              {header.is_default && <span className="website-header-default">Default</span>}
                              {isSelected && <span className="website-header-selected"><Check size={12} /> Selected</span>}
                            </span>
                          </span>
                          {header.description && <small>{header.description}</small>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {showFooter && (
                <div>
                  <span className="website-design-field-label">Choose a footer template</span>
                  <div className="website-footer-template-grid">
                    {data.options.footers.map((footer) => {
                      const isSelected = draft.footer_template_id === footer.id;
                      return (
                        <button
                          aria-pressed={isSelected}
                          className={`website-footer-template${isSelected ? " is-selected" : ""}`}
                          key={footer.id}
                          onClick={() => {
                            setDraft({
                              ...draft,
                              footer_template_id: footer.id,
                              footer_overrides: isSelected ? draft.footer_overrides : {},
                            });
                            setSavedMessage(null);
                          }}
                          type="button"
                        >
                          <span className="website-footer-template-preview">
                            <FooterTemplatePreview configuration={footer.configuration} />
                          </span>
                          <span className="website-footer-template-meta">
                            <strong>{footer.name}</strong>
                            <span className="website-header-template-badges">
                              {footer.is_default && <span className="website-header-default">Default</span>}
                              {isSelected && <span className="website-header-selected"><Check size={12} /> Selected</span>}
                            </span>
                          </span>
                          {footer.description && <small>{footer.description}</small>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {showTheme && data.options.themes.length === 0 && <p className="website-design-note">Ask your System Owner to activate a theme preset.</p>}
              {showHeader && data.options.headers.length === 0 && <p className="website-design-note">Ask your System Owner to activate a header template.</p>}
              {showFooter && data.options.footers.length === 0 && <p className="website-design-note">Ask your System Owner to activate a footer template.</p>}
            </section>
          )}

          {showFooter && selectedFooter && (
            <section className="content-card website-design-card website-footer-live-preview">
              <header><span className="website-design-icon"><Palette size={17} /></span><span><strong>Selected footer preview</strong><small>Updates as you edit this website’s footer. Changes apply after saving.</small></span></header>
              <FooterTemplatePreview
                configuration={effectiveFooterConfiguration}
                websiteMenuItems={draft.footer_menu.map((item) => item.label)}
              />
            </section>
          )}

          {showFooter && selectedFooter && (
            <section className="content-card website-design-card website-footer-colors-card">
              <header><span className="website-design-icon"><Palette size={17} /></span><span><strong>Footer colors</strong><small>These color changes apply only to this website.</small></span></header>
              <div className="website-design-colors">
                {footerColorFields.map(({ key, label }) => (
                  <label key={key}>
                    <span>{label}{draft.footer_overrides[key] && <small>Customized</small>}</span>
                    <span className="website-design-color-picker">
                      <input
                        aria-label={label}
                        onChange={(event) => changeFooterColor(key, event.target.value)}
                        type="color"
                        value={getColor(effectiveFooterConfiguration, key, footerColorDefaults[key])}
                      />
                      <code>{getColor(effectiveFooterConfiguration, key, footerColorDefaults[key])}</code>
                    </span>
                  </label>
                ))}
              </div>
            </section>
          )}

          {showFooter && selectedFooter && (
            <section className="content-card website-design-card website-footer-logo-card">
              <header><span className="website-design-icon"><SwatchBook size={17} /></span><span><strong>Footer logo and description</strong><small>Customize this website’s footer without changing the master template.</small></span></header>
              <label className="website-header-toggle">
                <input
                  checked={footerSetting("logoSection", true) !== false}
                  onChange={(event) => setFooterOverride("logoSection", event.target.checked, true)}
                  type="checkbox"
                />
                Show logo section
              </label>
              <label className="website-header-toggle">
                <input
                  checked={footerSetting("showLogo", true) !== false}
                  onChange={(event) => setFooterOverride("showLogo", event.target.checked, true)}
                  type="checkbox"
                />
                Show logo
              </label>
              <label className="website-header-url-field">
                Logo image URL
                <input
                  onChange={(event) => setFooterOverride("logoUrl", event.target.value.trim() || null)}
                  placeholder="https://example.com/logo.png"
                  type="url"
                  value={footerTextSetting("logoUrl")}
                />
              </label>
              <div className="website-header-dimensions">
                {([
                  { key: "logoWidth", label: "Logo width", fallback: 36 },
                  { key: "logoHeight", label: "Logo height", fallback: 36 },
                ] as const).map(({ key, label, fallback }) => (
                  <label key={key}>
                    {label} (px)
                    <input
                      max={512}
                      min={1}
                      onChange={(event) => {
                        const value = event.currentTarget.valueAsNumber;
                        if (Number.isFinite(value)) setFooterOverride(key, value);
                      }}
                      type="number"
                      value={getNumber(effectiveFooterConfiguration, key, fallback)}
                    />
                  </label>
                ))}
              </div>
              {([
                { key: "logoMargin", label: "Logo margin" },
                { key: "logoPadding", label: "Logo padding" },
              ] as const).map(({ key, label }) => {
                const spacing = getSpacing(effectiveFooterConfiguration, key);
                return (
                  <fieldset className="website-header-spacing" key={key}>
                    <legend>{label} (px)</legend>
                    <div>
                      {spacingDirections.map(({ key: direction, label: directionLabel }) => (
                        <label key={direction}>
                          {directionLabel}
                          <input
                            max={100}
                            min={0}
                            onChange={(event) => changeFooterSpacing(
                              key,
                              direction,
                              event.currentTarget.valueAsNumber,
                            )}
                            type="number"
                            value={spacing[direction]}
                          />
                        </label>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
              <label className="website-footer-description-field">
                Description
                <textarea
                  maxLength={500}
                  onChange={(event) => setFooterOverride("description", event.target.value.trim() || null)}
                  placeholder="A short description about your website"
                  value={footerTextSetting("description")}
                />
              </label>
            </section>
          )}

          {showFooter && selectedFooter && (
            <section className="content-card website-design-card website-footer-menu-card">
              <header><span className="website-design-icon"><SwatchBook size={17} /></span><span><strong>Footer menu</strong><small>Add published pages from this website, rename labels, and arrange their order.</small></span></header>
              <label className="website-header-toggle">
                <input
                  checked={footerSetting("navigationSections", true) !== false}
                  onChange={(event) => setFooterOverride("navigationSections", event.target.checked, true)}
                  type="checkbox"
                />
                Show footer menu
              </label>
              <div className="website-header-menu-add">
                <select
                  aria-label="Select a published footer page"
                  onChange={(event) => setSelectedFooterMenuPage(event.target.value)}
                  value={selectedFooterMenuPage}
                >
                  <option value="">Choose a published page</option>
                  {pages
                    .filter((page) => !draft.footer_menu.some((item) => item.page_id === Number(page.id)))
                    .map((page) => <option key={page.id} value={page.id}>{page.title}</option>)}
                </select>
                <button
                  className="secondary-button"
                  disabled={!selectedFooterMenuPage}
                  onClick={addFooterMenuPage}
                  type="button"
                >
                  <Plus size={14} /> Add page
                </button>
              </div>
              {draft.footer_menu.length > 0 ? (
                <ol className="website-header-menu-list">
                  {draft.footer_menu.map((item, index) => {
                    const page = pages.find((entry) => Number(entry.id) === item.page_id);
                    return (
                      <li key={item.page_id}>
                        <span className="website-header-menu-page">{page?.title ?? item.label}</span>
                        <input
                          aria-label={`Footer menu label for ${page?.title ?? item.label}`}
                          maxLength={80}
                          onChange={(event) => updateFooterMenuItem(index, event.target.value)}
                          value={item.label}
                        />
                        <span className="website-header-menu-actions">
                          <button aria-label={`Move footer item ${item.label} up`} disabled={index === 0} onClick={() => moveFooterMenuItem(index, -1)} type="button"><ArrowUp size={14} /></button>
                          <button aria-label={`Move footer item ${item.label} down`} disabled={index === draft.footer_menu.length - 1} onClick={() => moveFooterMenuItem(index, 1)} type="button"><ArrowDown size={14} /></button>
                          <button aria-label={`Remove footer item ${item.label}`} onClick={() => {
                            setDraft({
                              ...draft,
                              footer_menu: draft.footer_menu.filter((_, itemIndex) => itemIndex !== index),
                            });
                            setSavedMessage(null);
                          }} type="button"><Trash2 size={14} /></button>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="website-design-note">No published pages are in the footer menu. Publish a page, then add it here.</p>
              )}
            </section>
          )}

          {showFooter && selectedFooter && (
            <section className="content-card website-design-card website-footer-content-card">
              <header><span className="website-design-icon"><Palette size={17} /></span><span><strong>Footer content</strong><small>Manage contact details, social links, and copyright for this website.</small></span></header>
              <label className="website-header-toggle">
                <input
                  checked={footerSetting("contactSection", true) !== false}
                  onChange={(event) => setFooterOverride("contactSection", event.target.checked, true)}
                  type="checkbox"
                />
                Show contact section
              </label>
              <div className="website-footer-fields">
                <label>
                  Contact email
                  <input
                    onChange={(event) => setFooterOverride("contactEmail", event.target.value.trim() || null)}
                    placeholder="hello@example.com"
                    type="email"
                    value={footerTextSetting("contactEmail")}
                  />
                </label>
                <label>
                  WhatsApp
                  <input
                    onChange={(event) => setFooterOverride("contactWhatsApp", event.target.value.trim() || null)}
                    placeholder="+1 555 0100"
                    type="tel"
                    value={footerTextSetting("contactWhatsApp")}
                  />
                </label>
                <label>
                  Contact phone
                  <input
                    onChange={(event) => setFooterOverride("contactPhone", event.target.value.trim() || null)}
                    placeholder="+1 555 0100"
                    type="tel"
                    value={footerTextSetting("contactPhone")}
                  />
                </label>
                <label className="website-footer-address-field">
                  Contact address
                  <textarea
                    maxLength={300}
                    onChange={(event) => setFooterOverride("contactAddress", event.target.value.trim() || null)}
                    placeholder="Business address"
                    value={footerTextSetting("contactAddress")}
                  />
                </label>
              </div>
              <label className="website-header-toggle">
                <input
                  checked={footerSetting("socialSection", false) === true}
                  onChange={(event) => setFooterOverride("socialSection", event.target.checked, false)}
                  type="checkbox"
                />
                Show social section
              </label>
              <div className="website-footer-fields">
                {footerSocialPlatforms.map(({ key, label }) => (
                  <label key={key}>
                    {label} URL
                    <input
                      onChange={(event) => changeFooterSocialLink(key, event.target.value)}
                      placeholder={`https://${key}.com/your-page`}
                      type="url"
                      value={getFooterSocialLinks(footerSetting("socialLinks"))[key] ?? ""}
                    />
                  </label>
                ))}
              </div>
              <label className="website-footer-description-field">
                Copyright text
                <input
                  maxLength={240}
                  onChange={(event) => setFooterOverride("copyrightTemplate", event.target.value)}
                  placeholder="© {CURRENT_YEAR} {WEBSITE_NAME}. All Rights Reserved."
                  value={footerTextSetting("copyrightTemplate", "© {CURRENT_YEAR} {WEBSITE_NAME}. All Rights Reserved. | Powered by 1Vanta")}
                />
              </label>
              <label className="website-header-toggle">
                <input
                  checked={footerSetting("showPoweredBy", true) !== false}
                  onChange={(event) => setFooterOverride("showPoweredBy", event.target.checked, true)}
                  type="checkbox"
                />
                Show Powered by 1Vanta
              </label>
            </section>
          )}

          {showTheme && <section className="content-card website-design-card">
            <header><span className="website-design-icon"><Palette size={17} /></span><span><strong>Website colors</strong><small>Initial values come from the selected theme. Changes apply only to this website.</small></span></header>
            <div className="website-design-colors">
              {colorFields.map(({ key, label }) => (
                <label key={key}>
                  <span>{label}{draft.color_overrides[key] && <small>Customized</small>}</span>
                  <span className="website-design-color-picker">
                    <input
                      aria-label={label}
                      onChange={(event) => changeColor(key, event.target.value)}
                      type="color"
                      value={getColor(currentColors, key, "#157e70")}
                    />
                    <code>{getColor(currentColors, key, "#157e70")}</code>
                  </span>
                </label>
              ))}
            </div>
          </section>}

          {showHeader && draft.header_template_id && data.options.headers.length > 0 && (
            <>
              <section className="content-card website-design-card website-header-logo-card">
                <header><span className="website-design-icon"><SwatchBook size={17} /></span><span><strong>Logo and spacing</strong><small>Adjust this website’s header logo without changing its master template.</small></span></header>
                <label className="website-header-toggle">
                  <input
                    checked={headerSetting("showLogo", true) !== false}
                    onChange={(event) => setHeaderOverride("showLogo", event.target.checked)}
                    type="checkbox"
                  />
                  Show logo
                </label>
                <label className="website-header-url-field">
                  Logo image URL
                  <input
                    onChange={(event) => setHeaderOverride("logoUrl", event.target.value.trim() || null)}
                    placeholder="https://example.com/logo.png"
                    type="url"
                    value={typeof logoUrlSetting === "string" ? logoUrlSetting : ""}
                  />
                </label>
                <div className="website-header-dimensions">
                  {([
                    { key: "logoWidth", label: "Logo width", fallback: 36 },
                    { key: "logoHeight", label: "Logo height", fallback: 36 },
                  ] as const).map(({ key, label, fallback }) => (
                    <label key={key}>
                      {label} (px)
                      <input
                        max={512}
                        min={1}
                        onChange={(event) => {
                          const value = event.currentTarget.valueAsNumber;
                          if (Number.isFinite(value)) setHeaderOverride(key, value);
                        }}
                        type="number"
                        value={getNumber(effectiveHeaderConfiguration, key, fallback)}
                      />
                    </label>
                  ))}
                </div>
                {([
                  { key: "logoMargin", label: "Logo margin" },
                  { key: "logoPadding", label: "Logo padding" },
                ] as const).map(({ key, label }) => {
                  const spacing = getSpacing(effectiveHeaderConfiguration, key);
                  return (
                    <fieldset className="website-header-spacing" key={key}>
                      <legend>{label} (px)</legend>
                      <div>
                        {spacingDirections.map(({ key: direction, label: directionLabel }) => (
                          <label key={direction}>
                            {directionLabel}
                            <input
                              max={100}
                              min={0}
                              onChange={(event) => changeLogoSpacing(
                                key,
                                direction,
                                event.currentTarget.valueAsNumber,
                              )}
                              type="number"
                              value={spacing[direction]}
                            />
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  );
                })}
              </section>

              <section className="content-card website-design-card website-header-colors-card">
                <header><span className="website-design-icon"><Palette size={17} /></span><span><strong>Header colors</strong><small>These color changes apply only to this website.</small></span></header>
                <div className="website-design-colors">
                  {headerColorFields.map(({ key, label }) => {
                    const currentHeaderColors = {
                      ...selectedHeader?.configuration,
                      ...draft.header_overrides,
                    };
                    return (
                      <label key={key}>
                        <span>{label}{draft.header_overrides[key] && <small>Customized</small>}</span>
                        <span className="website-design-color-picker">
                          <input
                            aria-label={label}
                            onChange={(event) => changeHeaderColor(key, event.target.value)}
                            type="color"
                            value={getColor(currentHeaderColors, key, "#157e70")}
                          />
                          <code>{getColor(currentHeaderColors, key, "#157e70")}</code>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </section>

              <section className="content-card website-design-card website-header-menu-card">
                <header><span className="website-design-icon"><SwatchBook size={17} /></span><span><strong>Header menu</strong><small>Add published pages from this website, rename labels, and arrange their order.</small></span></header>
                <div className="website-header-menu-add">
                  <select
                    aria-label="Select a published page"
                    onChange={(event) => setSelectedMenuPage(event.target.value)}
                    value={selectedMenuPage}
                  >
                    <option value="">Choose a published page</option>
                    {pages
                      .filter((page) => !draft.header_menu.some((item) => item.page_id === Number(page.id)))
                      .map((page) => <option key={page.id} value={page.id}>{page.title}</option>)}
                  </select>
                  <button
                    className="secondary-button"
                    disabled={!selectedMenuPage}
                    onClick={addMenuPage}
                    type="button"
                  >
                    <Plus size={14} /> Add page
                  </button>
                </div>
                {draft.header_menu.length > 0 ? (
                  <ol className="website-header-menu-list">
                    {draft.header_menu.map((item, index) => {
                      const page = pages.find((entry) => Number(entry.id) === item.page_id);
                      return (
                        <li key={item.page_id}>
                          <span className="website-header-menu-page">{page?.title ?? item.label}</span>
                          <input
                            aria-label={`Menu label for ${page?.title ?? item.label}`}
                            maxLength={80}
                            onChange={(event) => updateMenuItem(index, { label: event.target.value })}
                            value={item.label}
                          />
                          <span className="website-header-menu-actions">
                            <button aria-label={`Move ${item.label} up`} disabled={index === 0} onClick={() => moveMenuItem(index, -1)} type="button"><ArrowUp size={14} /></button>
                            <button aria-label={`Move ${item.label} down`} disabled={index === draft.header_menu.length - 1} onClick={() => moveMenuItem(index, 1)} type="button"><ArrowDown size={14} /></button>
                            <button aria-label={`Remove ${item.label}`} onClick={() => {
                              setDraft({
                                ...draft,
                                header_menu: draft.header_menu.filter((_, itemIndex) => itemIndex !== index),
                              });
                              setSavedMessage(null);
                            }} type="button"><Trash2 size={14} /></button>
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className="website-design-note">No published pages are in the menu. Publish a page, then add it here.</p>
                )}
              </section>
            </>
          )}

          {showSinglePost && (
            <section className="content-card website-design-card website-single-post-editor">
              <header>
                <span className="website-design-icon"><Newspaper size={17} /></span>
                <span><strong>Single Post layout</strong><small>Reorder visible sections and add or hide optional elements. The title and post content are required.</small></span>
              </header>
              <section className="website-single-post-banner-controls">
                <header><span><strong>Centered title banner</strong><small>Customize the dark title section for this website.</small></span></header>
                <WebsiteMediaImagePicker
                  label="Banner background image"
                  onChange={(background_image) => changeSinglePostTitleBanner("background_image", background_image)}
                  value={draft.single_post_template.title_banner.background_image}
                  websiteId={websiteId}
                  emptyValueLabel="No image selected"
                />
                <div className="website-design-colors">
                  {([
                    { key: "background_color", label: "Banner background" },
                    { key: "text_color", label: "Title text" },
                    { key: "overlay_color", label: "Image overlay" },
                  ] as const).map(({ key, label }) => (
                    <label key={key}>
                      <span>{label}</span>
                      <span className="website-design-color-picker">
                        <input
                          aria-label={label}
                          onChange={(event) => changeSinglePostTitleBanner(key, event.target.value)}
                          type="color"
                          value={draft.single_post_template.title_banner[key]}
                        />
                        <code>{draft.single_post_template.title_banner[key]}</code>
                      </span>
                    </label>
                  ))}
                </div>
                <label className="website-single-post-padding-field">
                  <span>Image overlay opacity <output>{draft.single_post_template.title_banner.overlay_opacity}%</output></span>
                  <input
                    max={100}
                    min={0}
                    onChange={(event) => changeSinglePostTitleBanner("overlay_opacity", event.currentTarget.valueAsNumber)}
                    step={5}
                    type="range"
                    value={draft.single_post_template.title_banner.overlay_opacity}
                  />
                </label>
                <label className="website-single-post-padding-field">
                  <span>Vertical padding <output>{draft.single_post_template.title_banner.vertical_padding}px</output></span>
                  <input
                    max={160}
                    min={16}
                    onChange={(event) => changeSinglePostTitleBanner("vertical_padding", event.currentTarget.valueAsNumber)}
                    step={4}
                    type="range"
                    value={draft.single_post_template.title_banner.vertical_padding}
                  />
                </label>
              </section>
              <ol className="website-single-post-section-list" aria-label="Visible post sections in order">
                {draft.single_post_template.sections.map((key, index) => {
                  const sectionOption = websiteSinglePostSections.find((option) => option.key === key);
                  if (!sectionOption) return null;
                  return (
                    <li key={key}>
                      <span className="website-single-post-section-order">{index + 1}</span>
                      <span className="website-single-post-section-copy">
                        <strong>{sectionOption.label}</strong>
                        <small>{sectionOption.description}</small>
                      </span>
                      <span className="website-header-menu-actions">
                        <button aria-label={`Move ${sectionOption.label} up`} disabled={index === 0} onClick={() => moveSinglePostSection(index, -1)} type="button"><ArrowUp size={14} /></button>
                        <button aria-label={`Move ${sectionOption.label} down`} disabled={index === draft.single_post_template.sections.length - 1} onClick={() => moveSinglePostSection(index, 1)} type="button"><ArrowDown size={14} /></button>
                        {key === "title" || key === "content"
                          ? <span className="website-single-post-required">Required</span>
                          : <button aria-label={`Hide ${sectionOption.label}`} onClick={() => hideSinglePostSection(key)} type="button"><Trash2 size={14} /></button>}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <fieldset className="website-single-post-add-sections">
                <legend>Add sections</legend>
                {websiteSinglePostSections.every(({ key }) => draft.single_post_template.sections.includes(key))
                  ? <p className="website-design-note">All available sections are shown.</p>
                  : websiteSinglePostSections
                    .filter(({ key }) => !draft.single_post_template.sections.includes(key))
                    .map((option) => (
                    <label key={option.key}>
                      <input
                        checked={false}
                        onChange={() => addSinglePostSection(option.key)}
                        type="checkbox"
                      />
                      <span><strong>{option.label}</strong><small>{option.description}</small></span>
                    </label>
                    ))}
              </fieldset>
            </section>
          )}
          {section === "header" && (
            <WebsiteCustomCodePanel
              onEntriesChange={(entries: WebsiteCustomCodeEntry[]) => {
                setDraft((current) => current
                  ? {
                      ...current,
                      header_overrides: {
                        ...current.header_overrides,
                        [websiteCustomCodeStorageKey]: JSON.stringify(entries),
                      },
                    }
                  : current);
                setSavedMessage(null);
              }}
              title="Header → Custom Code"
              websiteId={websiteId}
            />
          )}
        </div>

        {showSinglePost && (
          <section className="website-design-preview-panel">
            <span className="card-kicker">LIVE PREVIEW</span>
            <SinglePostTemplatePreview
              sections={draft.single_post_template.sections}
              titleBanner={draft.single_post_template.title_banner}
              style={{
                "--single-post-preview-background": getColor(currentColors, "backgroundColor", "#ffffff"),
                "--single-post-preview-surface": getColor(currentColors, "surfaceColor", "#f7f9f8"),
                "--single-post-preview-text": getColor(currentColors, "textColor", "#1c302c"),
                "--single-post-preview-heading": getColor(currentColors, "headingColor", "#1c302c"),
                "--single-post-preview-link": getColor(currentColors, "linkColor", "#157e70"),
                "--single-post-preview-accent": getColor(currentColors, "accentColor", "#e9f5f2"),
              } as CSSProperties}
            />
            <p>Changes appear on all published posts after saving.</p>
          </section>
        )}

        {section !== "header" && section !== "footer" && !showSinglePost && (
          <section className="website-design-preview-panel">
            <span className="card-kicker">LIVE PREVIEW</span>
            <WebsiteDesignPreview data={data} draft={draft} />
            <p>Changes appear on the website after saving.</p>
          </section>
        )}
      </div>
    </div>
  );
}
