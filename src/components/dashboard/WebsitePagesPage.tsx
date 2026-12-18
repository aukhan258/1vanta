"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Eye,
  FilePenLine,
  LayoutTemplate,
  LoaderCircle,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import {
  createWebsitePage,
  deleteWebsitePage,
  getWebsiteById,
  getWebsitePages,
  updateWebsitePage,
  type Website,
  type WebsitePage,
} from "@/lib/auth-api";
import { useAppSelector } from "@/store/hooks";
import WebsitePagePreview from "@/components/dashboard/WebsitePagePreview";

type PageFormValues = {
  title: string;
  slug: string;
  content: string;
};

const emptyPageForm: PageFormValues = { title: "", slug: "", content: "" };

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

function formatLastModified(page: WebsitePage) {
  const timestamp = page.updatedAt ?? page.createdAt;
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

export default function WebsitePagesPage({
  websiteId,
}: {
  websiteId: string;
}) {
  const userRole = useAppSelector((state) => state.users.currentUser?.role.name);
  const canManagePages = userRole === "admin" || userRole === "team_member";
  const [website, setWebsite] = useState<Website | null>(null);
  const [pages, setPages] = useState<WebsitePage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [form, setForm] = useState<PageFormValues>(emptyPageForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingPageId, setPendingPageId] = useState<string | null>(null);
  const [previewPage, setPreviewPage] = useState<WebsitePage | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([getWebsiteById(websiteId), getWebsitePages(websiteId)])
      .then(([loadedWebsite, loadedPages]) => {
        if (!active) return;
        setWebsite(loadedWebsite);
        setPages(loadedPages);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load this website's pages.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey, websiteId]);

  useEffect(() => {
    if (!isEditorOpen && !previewPage) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSaving) {
        setIsEditorOpen(false);
        setPreviewPage(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isEditorOpen, isSaving, previewPage]);

  function retryLoading() {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  async function refreshPages() {
    setPages(await getWebsitePages(websiteId));
  }

  function openNewPage() {
    setForm(emptyPageForm);
    setSlugTouched(false);
    setFormError(null);
    setActionError(null);
    setIsEditorOpen(true);
  }

  function handleTitleChange(title: string) {
    setForm((current) => ({
      ...current,
      title,
      ...(!slugTouched ? { slug: slugify(title) } : {}),
    }));
  }

  async function handleSavePage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const title = form.title.trim();
    const slug = slugify(form.slug);

    if (!title) {
      setFormError("Enter a page title.");
      return;
    }
    if (!slug) {
      setFormError("Enter a URL slug using letters, numbers, or hyphens.");
      return;
    }

    setIsSaving(true);
    try {
      const input = {
        title,
        slug,
        path: pagePath(slug),
        content: form.content,
        status: "draft" as const,
      };
      await createWebsitePage(websiteId, input);
      setIsEditorOpen(false);
      try {
        await refreshPages();
      } catch (refreshError: unknown) {
        setActionError(
          `Page saved, but the list could not be refreshed: ${
            refreshError instanceof Error ? refreshError.message : "Please try again."
          }`,
        );
      }
    } catch (saveError: unknown) {
      setFormError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save this page. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function togglePublished(page: WebsitePage) {
    const status = page.status === "published" ? "draft" : "published";
    setPendingPageId(page.id);
    setActionError(null);
    try {
      await updateWebsitePage(websiteId, page.id, {
        title: page.title,
        slug: page.slug,
        path: page.path ?? pagePath(page.slug),
        content: page.content,
        status,
        seo_title: page.seoTitle ?? null,
        meta_description: page.metaDescription ?? null,
        primary_keyword: page.primaryKeyword ?? null,
        secondary_keywords: page.secondaryKeywords ?? [],
        featured_image: page.featuredImage ?? null,
        canonical_url: page.canonicalUrl ?? null,
        indexable: page.indexable ?? true,
        open_graph_title: page.openGraphTitle ?? null,
        open_graph_description: page.openGraphDescription ?? null,
        open_graph_image: page.openGraphImage ?? null,
        twitter_title: page.twitterTitle ?? null,
        twitter_description: page.twitterDescription ?? null,
        twitter_image: page.twitterImage ?? null,
        schema_markup: page.schemaMarkup ?? null,
      });
      setPages((current) =>
        current.map((item) =>
          item.id === page.id
            ? { ...item, status, updatedAt: new Date().toISOString() }
            : item,
        ),
      );
      try {
        await refreshPages();
      } catch (refreshError: unknown) {
        setActionError(
          `Publication status changed, but the list could not be refreshed: ${
            refreshError instanceof Error ? refreshError.message : "Please try again."
          }`,
        );
      }
    } catch (updateError: unknown) {
      setActionError(
        updateError instanceof Error
          ? updateError.message
          : "Could not update the publication status.",
      );
    } finally {
      setPendingPageId(null);
    }
  }

  async function handleDeletePage(page: WebsitePage) {
    const result = await Swal.fire({
      icon: "warning",
      title: `Delete "${page.title}"?`,
      text: "This page will be permanently removed from this website.",
      showCancelButton: true,
      confirmButtonText: "Delete page",
      cancelButtonText: "Keep page",
      customClass: {
        popup: "vanto-alert",
        confirmButton: "vanto-alert-button",
        cancelButton: "vanto-alert-cancel",
      },
      buttonsStyling: false,
    });
    if (!result.isConfirmed) return;

    setPendingPageId(page.id);
    setActionError(null);
    try {
      await deleteWebsitePage(websiteId, page.id);
      setPages((current) => current.filter((item) => item.id !== page.id));
    } catch (deleteError: unknown) {
      setActionError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete this page.",
      );
    } finally {
      setPendingPageId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="website-pages-state" role="status">
        <LoaderCircle className="website-creation-spinner" size={18} />
        Loading pages...
      </div>
    );
  }

  if (error || !website) {
    return (
      <div className="website-pages-state website-pages-load-error" role="alert">
        <p>{error ?? "This website could not be found."}</p>
        <button className="secondary-button" onClick={retryLoading} type="button">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-page website-detail-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow page-eyebrow">
            <span className="eyebrow-dot" /> WEBSITE CONTENT
          </div>
          <h1>Pages</h1>
          <p>Manage the pages for {website.name}.</p>
        </div>
        {canManagePages && (
          <button className="primary-button heading-action" onClick={openNewPage} type="button">
            <Plus size={16} /> Add page
          </button>
        )}
      </div>

      {actionError && (
        <p className="website-page-action-error" role="alert">
          {actionError}
          <button
            aria-label="Dismiss error"
            className="icon-button"
            onClick={() => setActionError(null)}
            type="button"
          >
            <X size={15} />
          </button>
        </p>
      )}

      <section className="content-card website-pages-card">
        <header className="website-pages-heading">
          <div>
            <span className="card-kicker">SITE CONTENT</span>
            <h2>
              {website.name}
              <span className="table-count">{pages.length}</span>
            </h2>
          </div>
        </header>

        {pages.length > 0 ? (
          <div className="website-pages-table-scroll">
            <table className="website-pages-table">
              <thead>
                <tr>
                  <th scope="col">Page</th>
                  <th scope="col">URL path</th>
                  <th scope="col">Last modified</th>
                  <th scope="col">Published</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pages.map((page) => {
                  const isPublished = page.status === "published";
                  const isPending = pendingPageId === page.id;
                  return (
                    <tr key={page.id}>
                      <td>
                        <div className="website-pages-page-name">
                          <span className="website-page-icon"><FilePenLine size={16} /></span>
                          <strong>{page.title}</strong>
                        </div>
                      </td>
                      <td><code className="website-pages-path">{page.path ?? pagePath(page.slug)}</code></td>
                      <td className="website-pages-modified">{formatLastModified(page)}</td>
                      <td>
                        {canManagePages ? (
                          <button
                            aria-checked={isPublished}
                            aria-label={`${isPublished ? "Unpublish" : "Publish"} ${page.title}`}
                            className={`website-publish-toggle${isPublished ? " is-published" : ""}`}
                            disabled={isPending}
                            onClick={() => void togglePublished(page)}
                            role="switch"
                            type="button"
                          >
                            <span className="website-publish-toggle-track"><span /></span>
                            <span>{isPublished ? "Published" : "Draft"}</span>
                          </button>
                        ) : (
                          <span className={`website-page-status website-page-status-${page.status ?? "draft"}`}>
                            {page.status ?? "Draft"}
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="website-page-actions">
                          <button
                            aria-label={`Preview ${page.title}`}
                            className="website-page-action"
                            onClick={() => setPreviewPage(page)}
                            title="Preview"
                            type="button"
                          >
                            <Eye size={15} /><span>Preview</span>
                          </button>
                          {canManagePages && (
                            <>
                              <Link
                                aria-label={`Edit ${page.title}`}
                                className="website-page-action"
                                href={`/websites/${encodeURIComponent(websiteId)}/pages/${encodeURIComponent(page.id)}/edit`}
                                title="Edit page"
                              >
                                <FilePenLine size={15} /><span>Edit</span>
                              </Link>
                              <Link
                                aria-label={`Edit ${page.title} with builder`}
                                className="website-page-action"
                                href={`/websites/${encodeURIComponent(websiteId)}/pages/${encodeURIComponent(page.id)}/builder`}
                                title="Edit with builder"
                              >
                                <LayoutTemplate size={15} /><span>Builder</span>
                              </Link>
                              <button
                                aria-label={`Delete ${page.title}`}
                                className="website-page-action website-page-action-danger"
                                disabled={isPending}
                                onClick={() => void handleDeletePage(page)}
                                title="Delete page"
                                type="button"
                              >
                                <Trash2 size={15} /><span>Delete</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="website-pages-empty-state">
            <span className="website-page-empty-icon"><FilePenLine size={20} /></span>
            <strong>No pages yet</strong>
            <p>Add a page to start building this website.</p>
            {canManagePages && (
              <button className="secondary-button" onClick={openNewPage} type="button">
                <Plus size={15} /> Add page
              </button>
            )}
          </div>
        )}
      </section>

      {isEditorOpen && (
        <div
          className="website-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) setIsEditorOpen(false);
          }}
        >
          <section
            aria-labelledby="website-page-editor-title"
            aria-modal="true"
            className="website-modal website-page-editor-modal"
            role="dialog"
          >
            <header className="website-modal-header">
              <div>
                <span className="card-kicker">NEW PAGE</span>
                <h2 id="website-page-editor-title">Add a page</h2>
                <p>Page URL is generated from its slug. New pages start as drafts.</p>
              </div>
              <button
                aria-label="Close dialog"
                className="icon-button website-modal-close"
                disabled={isSaving}
                onClick={() => setIsEditorOpen(false)}
                type="button"
              >
                <X size={19} />
              </button>
            </header>
            <form className="website-page-editor-form" onSubmit={handleSavePage}>
              <label>
                Page title
                <input
                  autoFocus
                  maxLength={120}
                  onChange={(event) => handleTitleChange(event.target.value)}
                  placeholder="About us"
                  required
                  value={form.title}
                />
              </label>
              <label>
                URL slug
                <input
                  maxLength={120}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setForm((current) => ({ ...current, slug: event.target.value }));
                  }}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  placeholder="about-us"
                  required
                  value={form.slug}
                />
                <small className="website-page-field-hint">
                  {website.url.replace(/\/$/, "")}{pagePath(slugify(form.slug))}
                </small>
              </label>
              <label>
                Page content
                <textarea
                  maxLength={100000}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, content: event.target.value }))
                  }
                  placeholder="Write the content for this page..."
                  rows={8}
                  value={form.content}
                />
              </label>
              {formError && <p className="website-form-error" role="alert">{formError}</p>}
              <div className="website-form-actions">
                <button
                  className="secondary-button"
                  disabled={isSaving}
                  onClick={() => setIsEditorOpen(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button className="primary-button" disabled={isSaving} type="submit">
                  {isSaving ? (
                    <><LoaderCircle className="website-creation-spinner" size={15} /> Saving...</>
                  ) : "Create page"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {previewPage && (
        <div
          className="website-modal-backdrop website-page-preview-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreviewPage(null);
          }}
        >
          <section
            aria-labelledby="website-page-preview-title"
            aria-modal="true"
            className="website-modal website-page-preview-modal"
            role="dialog"
          >
            <header className="website-modal-header">
              <div>
                <span className="card-kicker">PAGE PREVIEW</span>
                <h2 id="website-page-preview-title">{previewPage.title}</h2>
                <p>{website.name} · {previewPage.path ?? pagePath(previewPage.slug)}</p>
              </div>
              <button
                aria-label="Close preview"
                className="icon-button website-modal-close"
                onClick={() => setPreviewPage(null)}
                type="button"
              >
                <X size={19} />
              </button>
            </header>
            <WebsitePagePreview
              content={previewPage.content}
              title={previewPage.title}
              websiteName={website.name}
            />
          </section>
        </div>
      )}
    </div>
  );
}
