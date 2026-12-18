"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  ImagePlus,
  Images,
  LoaderCircle,
  Monitor,
  MoreVertical,
  Save,
  Smartphone,
  Tablet,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import {
  generateWebsitePageFieldDraft,
  getWebsiteById,
  getWebsiteMedia,
  getWebsitePages,
  updateWebsitePage,
  validateWebsitePageSeo,
  type Website,
  type WebsiteMedia,
  type WebsitePage,
  type WebsitePageGenerationField,
  type WebsiteSeoReport,
} from "@/lib/auth-api";
import WebsiteAiFieldAction from "@/components/dashboard/WebsiteAiFieldAction";
import {
  fieldMatchScore,
  getPageSeoChecks,
  getSeoReadableContent,
  type PageSeoFields,
  type PageSeoTier,
} from "@/lib/website-page-seo";

type EditorFields = PageSeoFields;
type PreviewViewport = "desktop" | "tablet" | "mobile";

const emptyFields: EditorFields = {
  title: "",
  slug: "",
  metaTitle: "",
  metaDescription: "",
  primaryKeyword: "",
  secondaryKeywords: "",
  featuredImage: "",
  content: "",
  canonicalUrl: "",
  indexable: true,
  openGraphTitle: "",
  openGraphDescription: "",
  openGraphImage: "",
  twitterTitle: "",
  twitterDescription: "",
  twitterImage: "",
  schemaMarkup: "",
};

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

function pagePath(slug: string) {
  return slug === "home" ? "/" : `/${slug}`;
}

function defaultCanonicalUrl(websiteUrl: string, slug: string) {
  try {
    return new URL(pagePath(slug), websiteUrl).href;
  } catch {
    return "";
  }
}

function snippetText(value: string, maxLength: number) {
  const text = value.trim();
  return text.length > maxLength
    ? `${text.slice(0, maxLength - 1).trimEnd()}…`
    : text;
}

function siteOrigin(siteUrl: string | undefined) {
  if (!siteUrl) return "";
  try {
    return new URL(siteUrl).origin;
  } catch {
    return siteUrl;
  }
}

function breadcrumbUrl(value: string) {
  try {
    const url = new URL(value);
    const path = url.pathname.split("/").filter(Boolean).join(" › ");
    return `${url.protocol}//${url.host}${path ? ` › ${path}` : ""}`;
  } catch {
    return value;
  }
}

function tierLabel(tier: PageSeoTier) {
  if (tier === "strong") return "Strong";
  if (tier === "good") return "Good";
  if (tier === "partial") return "Needs improvement";
  return "Needs attention";
}

function MatchProgress({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  const tier: PageSeoTier =
    value >= 85 ? "strong" : value >= 65 ? "good" : value >= 40 ? "partial" : "poor";
  return (
    <div aria-label={`${label}: ${value}% match`} className={`page-seo-progress is-${tier}`} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
      <div className="page-seo-progress-copy">
        <span>{label}</span>
        <strong>{value}% match</strong>
      </div>
      <div className="page-seo-progress-track">
        <span style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="page-editor-field" htmlFor={id}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function FeaturedImagePreview({ url, alt }: { url: string; alt: string }) {
  const [hasError, setHasError] = useState(false);
  if (!url.trim()) return null;

  const isSafeUrl = url.startsWith("/") && !url.startsWith("//")
    ? true
    : (() => {
        try {
          const parsed = new URL(url);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      })();

  return (
    <div aria-label="Featured image preview" className="page-seo-featured-image-preview">
      {isSafeUrl && !hasError ? (
        <Image
          alt={alt}
          fill
          onError={() => setHasError(true)}
          sizes="200px"
          src={url}
          unoptimized
        />
      ) : (
        <span role="status">Image preview unavailable. Check that the URL is publicly accessible.</span>
      )}
    </div>
  );
}

function SocialCardPreview({
  label,
  imageUrl,
  title,
  description,
}: {
  label: string;
  imageUrl: string;
  title: string;
  description: string;
}) {
  const [hasImageError, setHasImageError] = useState(false);
  const trimmedUrl = imageUrl.trim();
  const isSafeUrl = trimmedUrl.startsWith("/") && !trimmedUrl.startsWith("//")
    ? true
    : (() => {
        try {
          const parsed = new URL(trimmedUrl);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      })();
  const canShowImage = Boolean(trimmedUrl && isSafeUrl && !hasImageError);

  return (
    <div aria-label={`${label} preview`} className="page-seo-social-preview" role="region">
      <span className="page-seo-google-preview-label">{label}</span>
      <div className="page-seo-social-card">
        <div className="page-seo-social-card-image">
          {canShowImage ? (
            <Image
              alt=""
              fill
              onError={() => setHasImageError(true)}
              sizes="(max-width: 650px) 100vw, 420px"
              src={trimmedUrl}
              unoptimized
            />
          ) : (
            <span>{trimmedUrl ? "Image preview unavailable" : "Choose an image to preview this card"}</span>
          )}
        </div>
        <div className="page-seo-social-card-copy">
          <strong>{title.trim() || "Social card title"}</strong>
          <p>{description.trim() || "Your social card description will appear here."}</p>
        </div>
      </div>
    </div>
  );
}

function WebsiteSeoImagePicker({
  websiteId,
  selectedUrl,
  onSelect,
  onClose,
}: {
  websiteId: string;
  selectedUrl: string;
  onSelect: (image: WebsiteMedia) => void;
  onClose: () => void;
}) {
  const [media, setMedia] = useState<WebsiteMedia[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getWebsiteMedia(websiteId)
      .then(({ media: loadedMedia }) => {
        if (active) setMedia(loadedMedia);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Could not load website media.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [websiteId]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="website-builder-media-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="website-seo-image-picker-title"
        aria-modal="true"
        className="website-builder-media-dialog"
        role="dialog"
      >
        <header className="website-builder-media-dialog-header">
          <div>
            <span className="card-kicker">WEBSITE MEDIA</span>
            <h2 id="website-seo-image-picker-title">Choose a featured image</h2>
          </div>
          <button
            aria-label="Close media picker"
            className="website-builder-remove-section"
            onClick={onClose}
            type="button"
          >
            <X size={15} />
          </button>
        </header>
        {isLoading ? (
          <div className="website-media-state" role="status">
            <LoaderCircle className="website-creation-spinner" size={17} />
            Loading media...
          </div>
        ) : error ? (
          <p className="website-page-action-error" role="alert">{error}</p>
        ) : media.length > 0 ? (
          <div className="website-builder-media-grid">
            {media.map((item) => (
              <button
                aria-pressed={selectedUrl === item.url}
                className={`website-builder-media-option${selectedUrl === item.url ? " is-selected" : ""}`}
                key={item.id}
                onClick={() => onSelect(item)}
                type="button"
              >
                <span className="website-builder-media-thumbnail">
                  <Image alt={item.altText || item.title} fill src={item.url} unoptimized />
                </span>
                <span className="website-builder-media-title">{item.title}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="website-media-empty">
            <span className="website-media-empty-icon"><Images size={20} /></span>
            <strong>No images in this media library</strong>
            <p>Upload an image to this website&apos;s media library, then choose it here.</p>
            <Link className="secondary-button" href={`/websites/${encodeURIComponent(websiteId)}/media`}>
              Open media library
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

export default function WebsitePageEditPage({
  websiteId,
  pageId,
}: {
  websiteId: string;
  pageId: string;
}) {
  const router = useRouter();
  const [website, setWebsite] = useState<Website | null>(null);
  const [page, setPage] = useState<WebsitePage | null>(null);
  const [fields, setFields] = useState<EditorFields>(emptyFields);
  const [savedFields, setSavedFields] = useState<EditorFields>(emptyFields);
  const [slugTouched, setSlugTouched] = useState(false);
  const [canonicalTouched, setCanonicalTouched] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [generatingField, setGeneratingField] = useState<string | null>(null);
  const [isValidatingSeo, setIsValidatingSeo] = useState(false);
  const [seoReport, setSeoReport] = useState<WebsiteSeoReport | null>(null);
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>("desktop");
  const [activeImageField, setActiveImageField] =
    useState<"featuredImage" | "openGraphImage" | "twitterImage" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getWebsiteById(websiteId), getWebsitePages(websiteId)])
      .then(([loadedWebsite, pages]) => {
        if (!active) return;
        const loadedPage = pages.find((item) => item.id === pageId);
        if (!loadedPage) {
          setError("This page could not be found in the selected website.");
          return;
        }
        setWebsite(loadedWebsite);
        setPage(loadedPage);
        const loadedFields: EditorFields = {
          ...emptyFields,
          title: loadedPage.title,
          slug: loadedPage.slug,
          metaTitle: loadedPage.seoTitle ?? "",
          metaDescription: loadedPage.metaDescription ?? "",
          primaryKeyword: loadedPage.primaryKeyword ?? "",
          secondaryKeywords: loadedPage.secondaryKeywords?.join(", ") ?? "",
          featuredImage: loadedPage.featuredImage ?? "",
          content: loadedPage.content,
          canonicalUrl: loadedPage.canonicalUrl ?? defaultCanonicalUrl(loadedWebsite.url, loadedPage.slug),
          indexable: loadedPage.indexable ?? true,
          openGraphTitle: loadedPage.openGraphTitle ?? "",
          openGraphDescription: loadedPage.openGraphDescription ?? "",
          openGraphImage: loadedPage.openGraphImage ?? "",
          twitterTitle: loadedPage.twitterTitle ?? "",
          twitterDescription: loadedPage.twitterDescription ?? "",
          twitterImage: loadedPage.twitterImage ?? "",
          schemaMarkup: loadedPage.schemaMarkup ?? "",
        };
        setFields(loadedFields);
        setSavedFields(loadedFields);
        setSlugTouched(false);
        setCanonicalTouched(Boolean(loadedPage.canonicalUrl?.trim()));
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Could not load this page.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [pageId, websiteId]);

  const analysisContent = useMemo(
    () => getSeoReadableContent(fields.content),
    [fields.content],
  );
  const seoFields = useMemo(
    () => ({ ...fields, content: analysisContent }),
    [analysisContent, fields],
  );
  const checks = useMemo(() => getPageSeoChecks(seoFields), [seoFields]);
  const hasUnsavedChanges = JSON.stringify(fields) !== JSON.stringify(savedFields);
  const builderHref = `/websites/${encodeURIComponent(websiteId)}/pages/${encodeURIComponent(pageId)}/builder`;
  const previewSiteUrl = siteOrigin(website?.url);
  const previewUrl = `${previewSiteUrl.replace(/\/$/, "")}${pagePath(slugify(fields.slug))}`;
  const previewBreadcrumb = breadcrumbUrl(previewUrl);
  const previewTitle = snippetText(fields.metaTitle || fields.title || "Your page title", 60);
  const previewDescription = snippetText(
    fields.metaDescription || "Add a meta description to preview how this page may appear in Google search results.",
    160,
  );
  const categories = useMemo(() => {
    const groups = new Map<string, typeof checks>();
    checks.forEach((check) => {
      const current = groups.get(check.category) ?? [];
      current.push(check);
      groups.set(check.category, current);
    });
    return [...groups.entries()];
  }, [checks]);

  function updateField<K extends keyof EditorFields>(key: K, value: EditorFields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
    setNotice(null);
    setError(null);
    setSeoReport(null);
  }

  function handleTitleChange(value: string) {
    setFields((current) => ({
      ...current,
      title: value,
      ...(!slugTouched
        ? {
            slug: slugify(value),
            ...(!canonicalTouched
              ? { canonicalUrl: defaultCanonicalUrl(website?.url ?? "", slugify(value)) }
              : {}),
          }
        : {}),
    }));
    setNotice(null);
    setError(null);
    setSeoReport(null);
  }

  async function generateField(
    fieldId: string,
    field: WebsitePageGenerationField,
    currentValue: string,
    context: string,
    applyValue: (value: string) => void,
  ) {
    if (!page || generatingField) return;
    setGeneratingField(fieldId);
    setError(null);
    try {
      const generated = await generateWebsitePageFieldDraft(websiteId, page.id, {
        field,
        current_value: currentValue,
        content: fields.content,
        field_context: context,
      });
      applyValue(generated.value);
    } catch (generationError: unknown) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : `Could not generate ${fieldId}.`,
      );
    } finally {
      setGeneratingField(null);
    }
  }

  async function validateWithAi() {
    if (!page || isValidatingSeo) return;
    setIsValidatingSeo(true);
    setError(null);
    try {
      const report = await validateWebsitePageSeo(websiteId, page.id, {
        title: fields.title,
        seo_title: fields.metaTitle,
        meta_description: fields.metaDescription,
        primary_keyword: fields.primaryKeyword,
        secondary_keywords: fields.secondaryKeywords
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
          .slice(0, 20),
        content: fields.content,
      });
      setSeoReport(report);
    } catch (validationError: unknown) {
      setError(
        validationError instanceof Error
          ? validationError.message
          : "Could not run the AI SEO review.",
      );
    } finally {
      setIsValidatingSeo(false);
    }
  }

  function handleSlugChange(value: string) {
    const slug = slugify(value);
    setSlugTouched(true);
    setFields((current) => ({
      ...current,
      slug: value,
      ...(!canonicalTouched
        ? { canonicalUrl: defaultCanonicalUrl(website?.url ?? "", slug) }
        : {}),
    }));
    setNotice(null);
    setError(null);
    setSeoReport(null);
  }

  function focusCheck(check: (typeof checks)[number]) {
    const target = document.getElementById(check.focusId);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
      target.focus({ preventScroll: true });
    }
  }

  async function saveChanges() {
    if (!page || isSaving) return false;
    const title = fields.title.trim();
    const slug = slugify(fields.slug);
    if (!title || !slug) {
      setError(!title ? "Enter a page title." : "Enter a URL slug using letters, numbers, or hyphens.");
      return false;
    }

    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      const input = {
        title,
        slug,
        path: slug === page.slug ? page.path ?? pagePath(slug) : pagePath(slug),
        content: fields.content,
        status: page.status ?? "draft" as const,
        seo_title: fields.metaTitle.trim() || null,
        meta_description: fields.metaDescription.trim() || null,
        primary_keyword: fields.primaryKeyword.trim() || null,
        secondary_keywords: fields.secondaryKeywords
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
          .slice(0, 20),
        featured_image: fields.featuredImage.trim() || null,
        canonical_url: fields.canonicalUrl.trim() || null,
        indexable: fields.indexable,
        open_graph_title: fields.openGraphTitle.trim() || null,
        open_graph_description: fields.openGraphDescription.trim() || null,
        open_graph_image: fields.openGraphImage.trim() || null,
        twitter_title: fields.twitterTitle.trim() || null,
        twitter_description: fields.twitterDescription.trim() || null,
        twitter_image: fields.twitterImage.trim() || null,
        schema_markup: fields.schemaMarkup.trim() || null,
      };
      await updateWebsitePage(websiteId, page.id, input);
      const persistedFields = { ...fields, title, slug };
      setFields(persistedFields);
      setSavedFields(persistedFields);
      setPage({
        ...page,
        title,
        slug,
        path: input.path,
        content: fields.content,
        seoTitle: input.seo_title,
        metaDescription: input.meta_description,
        primaryKeyword: input.primary_keyword,
        secondaryKeywords: input.secondary_keywords,
        featuredImage: input.featured_image,
        canonicalUrl: input.canonical_url,
        indexable: input.indexable,
        openGraphTitle: input.open_graph_title,
        openGraphDescription: input.open_graph_description,
        openGraphImage: input.open_graph_image,
        twitterTitle: input.twitter_title,
        twitterDescription: input.twitter_description,
        twitterImage: input.twitter_image,
        schemaMarkup: input.schema_markup,
        updatedAt: new Date().toISOString(),
      });
      setNotice("Page and SEO settings saved.");
      return true;
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this page.");
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  function savePage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveChanges();
  }

  async function openBuilder(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    if (!hasUnsavedChanges) {
      router.push(builderHref);
      return;
    }

    const result = await Swal.fire({
      icon: "warning",
      title: "You have unsaved changes",
      text: "Save your page and SEO changes before opening the visual Builder?",
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: "Save changes",
      denyButtonText: "Discard changes",
      cancelButtonText: "Stay here",
      customClass: {
        popup: "vanto-alert",
        confirmButton: "vanto-alert-button",
        denyButton: "vanto-alert-cancel",
        cancelButton: "vanto-alert-cancel",
      },
      buttonsStyling: false,
    });

    if (result.isConfirmed) {
      if (await saveChanges()) router.push(builderHref);
    } else if (result.isDenied) {
      router.push(builderHref);
    }
  }

  if (isLoading) {
    return <div className="website-pages-state" role="status"><LoaderCircle className="website-creation-spinner" size={18} /> Loading page editor...</div>;
  }
  if (error && !page) {
    return <div className="website-pages-state website-pages-load-error" role="alert"><p>{error}</p><Link className="secondary-button" href={`/websites/${encodeURIComponent(websiteId)}/pages`}>Back to pages</Link></div>;
  }
  if (!page || !website) return null;

  return (
    <div className="dashboard-page page-seo-editor-page">
      <div className="page-seo-editor-heading">
        <div>
          <Link className="page-seo-back-link" href={`/websites/${encodeURIComponent(websiteId)}/pages`}>
            <ArrowLeft size={15} /> All pages
          </Link>
          <div className="eyebrow page-eyebrow"><span className="eyebrow-dot" /> PAGE EDITOR</div>
          <h1>Edit {page.title}</h1>
          <p>{website.name} · Edit page details and on-page SEO settings.</p>
        </div>
        <div className="page-seo-heading-actions">
          <Link className="secondary-button" href={builderHref} id="page-content" onClick={(event) => void openBuilder(event)}>
            Open Builder <ExternalLink size={14} />
          </Link>
          <button className="primary-button" disabled={isSaving} form="page-seo-editor-form" type="submit">
            {isSaving ? <><LoaderCircle className="website-creation-spinner" size={15} /> Saving...</> : <><Save size={15} /> Save page</>}
          </button>
        </div>
      </div>

      <form className="page-seo-editor-layout" id="page-seo-editor-form" onSubmit={(event) => void savePage(event)}>
        <main className="page-seo-editor-main">
          {error && <p className="website-form-error" role="alert">{error}</p>}
          {notice && <p className="page-seo-save-notice" role="status">{notice}</p>}

          <section aria-labelledby="page-editor-details-title" className="content-card page-seo-editor-card">
            <header><span className="card-kicker">PAGE DETAILS</span><h2 id="page-editor-details-title">Page information</h2></header>
            <div className="page-seo-form-grid">
              <Field id="page-title" label="Page title / H1">
                <input id="page-title" maxLength={120} onChange={(event) => handleTitleChange(event.target.value)} required value={fields.title} />
                <WebsiteAiFieldAction
                  disabled={isSaving}
                  isGenerating={generatingField === "page-title"}
                  label="page title"
                  onClick={() => void generateField(
                    "page-title",
                    "page_title",
                    fields.title,
                    "Generate a clear, keyword-aware page title that works as the page H1.",
                    handleTitleChange,
                  )}
                />
              </Field>
              <Field id="page-slug" label="URL slug" hint={`${website.url.replace(/\/$/, "")}${pagePath(slugify(fields.slug))}`}>
                <input id="page-slug" maxLength={120} onChange={(event) => handleSlugChange(event.target.value)} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required value={fields.slug} />
              </Field>
              <Field id="primary-keyword" label="Primary keyword">
                <input id="primary-keyword" maxLength={120} onChange={(event) => updateField("primaryKeyword", event.target.value)} value={fields.primaryKeyword} />
                <WebsiteAiFieldAction
                  disabled={isSaving}
                  isGenerating={generatingField === "primary-keyword"}
                  label="primary keyword"
                  onClick={() => void generateField(
                    "primary-keyword",
                    "primary_keyword",
                    fields.primaryKeyword,
                    "Choose one focused search phrase that accurately matches this page's content and intent.",
                    (value) => updateField("primaryKeyword", value),
                  )}
                />
              </Field>
              <Field id="secondary-keywords" label="Secondary keywords" hint="Separate keywords with commas">
                <input id="secondary-keywords" onChange={(event) => updateField("secondaryKeywords", event.target.value)} value={fields.secondaryKeywords} />
                <WebsiteAiFieldAction
                  disabled={isSaving}
                  isGenerating={generatingField === "secondary-keywords"}
                  label="secondary keywords"
                  onClick={() => void generateField(
                    "secondary-keywords",
                    "secondary_keywords",
                    fields.secondaryKeywords,
                    "Suggest a short comma-separated list of closely related, distinct secondary search terms.",
                    (value) => updateField("secondaryKeywords", value),
                  )}
                />
              </Field>
            </div>
          </section>

          <section aria-labelledby="page-editor-meta-title" className="content-card page-seo-editor-card">
            <header><span className="card-kicker">SEARCH APPEARANCE</span><h2 id="page-editor-meta-title">Meta title &amp; description</h2></header>
            <div className="page-seo-form-grid">
              <div className="page-seo-field-block">
                <Field id="meta-title" label="Meta title">
                  <input id="meta-title" maxLength={120} onChange={(event) => updateField("metaTitle", event.target.value)} value={fields.metaTitle} />
                  <WebsiteAiFieldAction
                    disabled={isSaving}
                    isGenerating={generatingField === "meta-title"}
                    label="meta title"
                    onClick={() => void generateField(
                      "meta-title",
                      "seo_title",
                      fields.metaTitle,
                      "Write a natural, click-worthy meta title around 50–60 characters and place the primary keyword near the beginning.",
                      (value) => updateField("metaTitle", value),
                    )}
                  />
                </Field>
                <MatchProgress label="Title match" value={fieldMatchScore(seoFields, "metaTitle")} />
              </div>
              <div className="page-seo-field-block">
                <Field id="meta-description" label="Meta description">
                  <textarea id="meta-description" maxLength={1000} onChange={(event) => updateField("metaDescription", event.target.value)} rows={4} value={fields.metaDescription} />
                  <WebsiteAiFieldAction
                    disabled={isSaving}
                    isGenerating={generatingField === "meta-description"}
                    label="meta description"
                    onClick={() => void generateField(
                      "meta-description",
                      "meta_description",
                      fields.metaDescription,
                      "Write a truthful 140–160 character summary of this page. Include its primary keyword naturally and a clear value proposition or call to action.",
                      (value) => updateField("metaDescription", value),
                    )}
                  />
                </Field>
                <MatchProgress label="Description match" value={fieldMatchScore(seoFields, "metaDescription")} />
              </div>
            </div>
            <div aria-label="Google search result preview" className="page-seo-google-preview" role="region">
              <div className="page-seo-google-preview-toolbar">
                <span className="page-seo-google-preview-label">Google search preview</span>
                <div aria-label="Preview device size" className="page-seo-preview-devices" role="group">
                  <button
                    aria-label="Desktop preview"
                    aria-pressed={previewViewport === "desktop"}
                    className={previewViewport === "desktop" ? "is-active" : ""}
                    onClick={() => setPreviewViewport("desktop")}
                    title="Desktop"
                    type="button"
                  >
                    <Monitor size={14} /><span>Desktop</span>
                  </button>
                  <button
                    aria-label="Tablet preview"
                    aria-pressed={previewViewport === "tablet"}
                    className={previewViewport === "tablet" ? "is-active" : ""}
                    onClick={() => setPreviewViewport("tablet")}
                    title="Tablet"
                    type="button"
                  >
                    <Tablet size={14} /><span>Tablet</span>
                  </button>
                  <button
                    aria-label="Mobile preview"
                    aria-pressed={previewViewport === "mobile"}
                    className={previewViewport === "mobile" ? "is-active" : ""}
                    onClick={() => setPreviewViewport("mobile")}
                    title="Mobile"
                    type="button"
                  >
                    <Smartphone size={14} /><span>Mobile</span>
                  </button>
                </div>
              </div>
              <div className={`page-seo-google-result is-${previewViewport}`}>
                <div className="page-seo-google-result-top">
                  <span className="page-seo-google-site-icon" aria-hidden="true">
                    {(website.name.trim()[0] || "W").toUpperCase()}
                  </span>
                  <div className="page-seo-google-site">
                    <span>{website.name}</span>
                    <span>{previewBreadcrumb}</span>
                  </div>
                  <MoreVertical aria-hidden="true" className="page-seo-google-more" size={16} />
                </div>
                <span className="page-seo-google-title">{previewTitle}</span>
                <span className="page-seo-google-description">{previewDescription}</span>
              </div>
              <small>Preview is an estimate; Google may rewrite titles and descriptions for some searches.</small>
            </div>
          </section>

          <section aria-labelledby="page-editor-featured-image-title" className="content-card page-seo-editor-card">
            <header>
              <span className="card-kicker">PAGE MEDIA</span>
              <h2 id="page-editor-featured-image-title">Featured image</h2>
            </header>
            <Field
              hint="Used as the default social preview image when no Open Graph or Twitter image is set."
              id="featured-image"
              label="Page featured image URL"
            >
              <input
                id="featured-image"
                onChange={(event) => updateField("featuredImage", event.target.value)}
                value={fields.featuredImage}
              />
              <button
                className="secondary-button page-seo-media-select"
                onClick={() => setActiveImageField("featuredImage")}
                type="button"
              >
                <ImagePlus size={14} /> Choose from media
              </button>
              <FeaturedImagePreview
                alt={`${fields.title || "Page"} featured image`}
                key={fields.featuredImage}
                url={fields.featuredImage}
              />
            </Field>
          </section>

          <section aria-labelledby="page-editor-index-title" className="content-card page-seo-editor-card">
            <header><span className="card-kicker">PAGE-LEVEL SEO</span><h2 id="page-editor-index-title">Indexing &amp; canonical</h2></header>
            <div className="page-seo-form-grid">
              <Field id="indexability" label="Search indexability">
                <select id="indexability" onChange={(event) => updateField("indexable", event.target.value === "index")} value={fields.indexable ? "index" : "noindex"}>
                  <option value="index">Index this page</option>
                  <option value="noindex">Noindex this page</option>
                </select>
              </Field>
              <Field id="canonical-url" label="Canonical URL">
                <input id="canonical-url" onChange={(event) => { setCanonicalTouched(true); updateField("canonicalUrl", event.target.value); }} placeholder={`${website.url.replace(/\/$/, "")}${pagePath(fields.slug)}`} value={fields.canonicalUrl} />
              </Field>
            </div>
          </section>

          <section aria-labelledby="page-editor-social-title" className="content-card page-seo-editor-card">
            <header><span className="card-kicker">SOCIAL SHARING</span><h2 id="page-editor-social-title">Open Graph &amp; Twitter card</h2></header>
            <div className="page-seo-social-grid">
              <div className="page-seo-social-group">
                <h3>Open Graph</h3>
                <Field id="open-graph-title" label="Social title">
                  <input id="open-graph-title" onChange={(event) => updateField("openGraphTitle", event.target.value)} value={fields.openGraphTitle} />
                  <WebsiteAiFieldAction
                    disabled={isSaving}
                    isGenerating={generatingField === "open-graph-title"}
                    label="Open Graph title"
                    onClick={() => void generateField(
                      "open-graph-title",
                      "seo_title",
                      fields.openGraphTitle,
                      "Write a concise, engaging Open Graph sharing title for social feeds. Use the page topic and primary keyword naturally.",
                      (value) => updateField("openGraphTitle", value),
                    )}
                  />
                </Field>
                <Field id="open-graph-description" label="Social description">
                  <textarea id="open-graph-description" onChange={(event) => updateField("openGraphDescription", event.target.value)} rows={3} value={fields.openGraphDescription} />
                  <WebsiteAiFieldAction
                    disabled={isSaving}
                    isGenerating={generatingField === "open-graph-description"}
                    label="Open Graph description"
                    onClick={() => void generateField(
                      "open-graph-description",
                      "meta_description",
                      fields.openGraphDescription,
                      "Write an engaging Open Graph description for a social post. Summarize the page accurately and encourage a click without keyword stuffing.",
                      (value) => updateField("openGraphDescription", value),
                    )}
                  />
                </Field>
                <Field id="open-graph-image" label="Social image URL" hint="Use a publicly accessible image URL. AI can suggest copy, but does not create image files or URLs.">
                  <input id="open-graph-image" onChange={(event) => updateField("openGraphImage", event.target.value)} value={fields.openGraphImage} />
                  <button className="secondary-button page-seo-media-select" onClick={() => setActiveImageField("openGraphImage")} type="button">
                    <ImagePlus size={14} /> Choose from media
                  </button>
                </Field>
                <SocialCardPreview
                  description={fields.openGraphDescription || fields.metaDescription}
                  imageUrl={fields.openGraphImage || fields.featuredImage}
                  label="Open Graph card preview"
                  title={fields.openGraphTitle || fields.metaTitle || fields.title}
                />
              </div>
              <div className="page-seo-social-group">
                <h3>Twitter / X card</h3>
                <Field id="twitter-title" label="Card title">
                  <input id="twitter-title" onChange={(event) => updateField("twitterTitle", event.target.value)} value={fields.twitterTitle} />
                  <WebsiteAiFieldAction
                    disabled={isSaving}
                    isGenerating={generatingField === "twitter-title"}
                    label="Twitter card title"
                    onClick={() => void generateField(
                      "twitter-title",
                      "seo_title",
                      fields.twitterTitle,
                      "Write a concise, engaging title for a Twitter/X card. Make it readable at a glance and accurately represent the page.",
                      (value) => updateField("twitterTitle", value),
                    )}
                  />
                </Field>
                <Field id="twitter-description" label="Card description">
                  <textarea id="twitter-description" onChange={(event) => updateField("twitterDescription", event.target.value)} rows={3} value={fields.twitterDescription} />
                  <WebsiteAiFieldAction
                    disabled={isSaving}
                    isGenerating={generatingField === "twitter-description"}
                    label="Twitter card description"
                    onClick={() => void generateField(
                      "twitter-description",
                      "meta_description",
                      fields.twitterDescription,
                      "Write a short, compelling Twitter/X card description that accurately summarizes the page and invites readers to learn more.",
                      (value) => updateField("twitterDescription", value),
                    )}
                  />
                </Field>
                <Field id="twitter-image" label="Card image URL" hint="Use a publicly accessible image URL. AI can suggest copy, but does not create image files or URLs.">
                  <input id="twitter-image" onChange={(event) => updateField("twitterImage", event.target.value)} value={fields.twitterImage} />
                  <button className="secondary-button page-seo-media-select" onClick={() => setActiveImageField("twitterImage")} type="button">
                    <ImagePlus size={14} /> Choose from media
                  </button>
                </Field>
                <SocialCardPreview
                  description={fields.twitterDescription || fields.openGraphDescription || fields.metaDescription}
                  imageUrl={fields.twitterImage || fields.openGraphImage || fields.featuredImage}
                  label="Twitter / X card preview"
                  title={fields.twitterTitle || fields.openGraphTitle || fields.metaTitle || fields.title}
                />
              </div>
            </div>
          </section>

          <section aria-labelledby="page-editor-schema-title" className="content-card page-seo-editor-card">
            <header><span className="card-kicker">STRUCTURED DATA</span><h2 id="page-editor-schema-title">Page schema</h2></header>
            <Field id="schema-markup" label="JSON-LD schema markup" hint="Paste valid JSON-LD matching this page's topic.">
              <textarea id="schema-markup" onChange={(event) => updateField("schemaMarkup", event.target.value)} placeholder={'{"@context":"https://schema.org","@type":"WebPage"}'} rows={6} value={fields.schemaMarkup} />
              <WebsiteAiFieldAction
                disabled={isSaving}
                isGenerating={generatingField === "schema-markup"}
                label="page JSON-LD schema"
                onClick={() => void generateField(
                  "schema-markup",
                  "section_body",
                  fields.schemaMarkup,
                  "Generate a valid JSON-LD object for this page using schema.org. Return only the JSON object without markdown fences. Choose a schema type appropriate to the page topic and include the primary keyword naturally in relevant descriptive properties.",
                  (value) => updateField("schemaMarkup", value.replace(/^```(?:json)?\s*|\s*```$/gi, "").trim()),
                )}
              />
            </Field>
          </section>

          <div className="page-seo-bottom-actions">
            <Link className="secondary-button" href={`/websites/${encodeURIComponent(websiteId)}/pages`}>Cancel</Link>
            <button className="primary-button" disabled={isSaving} type="submit">{isSaving ? "Saving..." : "Save page"}</button>
          </div>
        </main>

        <aside aria-label="On-page SEO checklist" className="page-seo-checklist">
          <div className="page-seo-checklist-header">
            <div><span className="card-kicker">LIVE ANALYSIS</span><h2>On-Page SEO</h2></div>
            <span className="page-seo-check-count">{checks.length}/46</span>
          </div>
          <div className="page-seo-ai-review">
            <button className="secondary-button" disabled={isValidatingSeo || isSaving} onClick={() => void validateWithAi()} type="button">
              {isValidatingSeo
                ? <><LoaderCircle className="website-creation-spinner" size={13} /> Reviewing...</>
                : "Run AI SEO review"}
            </button>
            {seoReport && (
              <div aria-live="polite" className={`page-seo-ai-report is-${seoReport.overall_status}`}>
                <strong>AI review: {seoReport.overall_status.replaceAll("_", " ")}</strong>
                <span>{seoReport.checks.filter((check) => check.status === "passed").length} passed · {seoReport.checks.length} checks</span>
                {seoReport.recommendations.length > 0 && (
                  <ul>{seoReport.recommendations.slice(0, 3).map((recommendation) => <li key={recommendation}>{recommendation}</li>)}</ul>
                )}
              </div>
            )}
          </div>
          <div className="page-seo-checklist-legend">
            <span className="is-poor">Needs attention</span>
            <span className="is-partial">Improve</span>
            <span className="is-good">Good</span>
            <span className="is-strong">Strong</span>
          </div>
          <div className="page-seo-checklist-groups">
            {categories.map(([category, items]) => (
              <section className="page-seo-check-category" key={category}>
                <h3>{category}<span>{items.length}</span></h3>
                <ol>
                  {items.map((check) => (
                    <li key={check.number}>
                      <button className={`page-seo-check-row is-${check.tier}`} onClick={() => focusCheck(check)} type="button">
                        <span className="page-seo-check-number">{check.number}</span>
                        <span className="page-seo-check-label">{check.label}</span>
                        <span aria-label={`${tierLabel(check.tier)}: ${check.score}%`} className="page-seo-check-status" title={`${tierLabel(check.tier)} · ${check.score}%`} />
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
          <p className="page-seo-checklist-note">Checklist indicators update as you edit. Use the AI SEO review for a page-level report and recommendations; broken links, compression, and orphan status require a site crawl.</p>
        </aside>
      </form>
      {activeImageField && (
        <WebsiteSeoImagePicker
          onClose={() => setActiveImageField(null)}
          onSelect={(image) => {
            if (activeImageField === "featuredImage") {
              updateField("featuredImage", image.url);
            } else if (activeImageField === "openGraphImage") {
              updateField("openGraphImage", image.url);
            } else {
              updateField("twitterImage", image.url);
            }
            setActiveImageField(null);
          }}
          selectedUrl={fields[activeImageField]}
          websiteId={websiteId}
        />
      )}
    </div>
  );
}
