"use client";

import { useState } from "react";
import { Check, Link2, LoaderCircle, SearchCheck, X } from "lucide-react";
import type {
  WebsitePage,
  WebsitePageGenerationField,
  WebsiteSeoReport,
  WebsiteSeoStatus,
} from "@/lib/auth-api";
import WebsiteAiFieldAction from "@/components/dashboard/WebsiteAiFieldAction";

function pagePath(page: WebsitePage) {
  return page.path ?? (page.slug === "home" ? "/" : `/${page.slug}`);
}

function statusLabel(status: WebsiteSeoStatus) {
  if (status === "passed") return "Passed";
  if (status === "warning") return "Warning";
  return "Needs Improvement";
}

export default function WebsiteSeoReviewDialog({
  pageId,
  pages,
  pageTitle,
  seoTitle,
  metaDescription,
  primaryKeyword,
  secondaryKeywords,
  report,
  isValidating,
  isGeneratingField,
  fieldGenerationError,
  appliedLinkPageIds,
  onSeoTitleChange,
  onPageTitleChange,
  onMetaDescriptionChange,
  onPrimaryKeywordChange,
  onSecondaryKeywordsChange,
  onValidate,
  onGenerateField,
  onAddLink,
  onClose,
}: {
  pageId: string;
  pages: WebsitePage[];
  pageTitle: string;
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string;
  report: WebsiteSeoReport | null;
  isValidating: boolean;
  isGeneratingField: boolean;
  fieldGenerationError: string | null;
  appliedLinkPageIds: string[];
  onSeoTitleChange: (value: string) => void;
  onPageTitleChange: (value: string) => void;
  onMetaDescriptionChange: (value: string) => void;
  onPrimaryKeywordChange: (value: string) => void;
  onSecondaryKeywordsChange: (value: string) => void;
  onValidate: () => void;
  onGenerateField: (
    field: WebsitePageGenerationField,
    currentValue: string,
    fieldContext: string,
    applyValue: (value: string) => void,
  ) => void;
  onAddLink: (page: WebsitePage, anchorText: string) => void;
  onClose: () => void;
}) {
  const [anchorTexts, setAnchorTexts] = useState<Record<string, string>>({});

  return (
    <div className="website-seo-overlay">
      <section
        aria-labelledby="website-seo-dialog-title"
        aria-modal="true"
        className="website-seo-dialog"
        role="dialog"
      >
        <header className="website-builder-media-dialog-header">
          <div>
            <span className="card-kicker">SEO &amp; INTERNAL LINKS</span>
            <h2 id="website-seo-dialog-title">Page search settings</h2>
          </div>
          <button
            aria-label="Close SEO settings"
            className="website-builder-remove-section"
            onClick={onClose}
            type="button"
          >
            <X size={15} />
          </button>
        </header>

        <p className="website-seo-provider-note">
          AI field suggestions send website and page context to Google Gemini.
        </p>

        <div className="website-seo-fields">
          <label>
            Page title / H1
            <input
              maxLength={120}
              onChange={(event) => onPageTitleChange(event.target.value)}
              value={pageTitle}
            />
            <WebsiteAiFieldAction
              disabled={isValidating}
              isGenerating={isGeneratingField}
              label="page title"
              onClick={() => onGenerateField(
                "page_title",
                pageTitle,
                "This becomes the visible page title and primary H1.",
                onPageTitleChange,
              )}
            />
          </label>
          <label>
            Meta title
            <input
              maxLength={120}
              onChange={(event) => onSeoTitleChange(event.target.value)}
              value={seoTitle}
            />
            <small>{seoTitle.length} characters · suggested 50–60</small>
            <WebsiteAiFieldAction
              disabled={isValidating}
              isGenerating={isGeneratingField}
              label="SEO title"
              onClick={() => onGenerateField(
                "seo_title",
                seoTitle,
                "Consider the website brand and primary keyword naturally.",
                onSeoTitleChange,
              )}
            />
          </label>
          <label>
            Meta description
            <textarea
              maxLength={1000}
              onChange={(event) => onMetaDescriptionChange(event.target.value)}
              rows={3}
              value={metaDescription}
            />
            <small>{metaDescription.length} characters · suggested 140–160</small>
            <WebsiteAiFieldAction
              disabled={isValidating}
              isGenerating={isGeneratingField}
              label="meta description"
              onClick={() => onGenerateField(
                "meta_description",
                metaDescription,
                "Describe the actual content of this page and include relevant business information.",
                onMetaDescriptionChange,
              )}
            />
          </label>
          <label>
            Primary keyword
            <input
              maxLength={120}
              onChange={(event) => onPrimaryKeywordChange(event.target.value)}
              value={primaryKeyword}
            />
            <WebsiteAiFieldAction
              disabled={isValidating}
              isGenerating={isGeneratingField}
              label="primary keyword"
              onClick={() => onGenerateField(
                "primary_keyword",
                primaryKeyword,
                "Choose one distinct search phrase that matches this page's content and intent.",
                onPrimaryKeywordChange,
              )}
            />
          </label>
          <label>
            Secondary keywords
            <input
              maxLength={2400}
              onChange={(event) => onSecondaryKeywordsChange(event.target.value)}
              placeholder="Separate keywords with commas"
              value={secondaryKeywords}
            />
            <WebsiteAiFieldAction
              disabled={isValidating}
              isGenerating={isGeneratingField}
              label="secondary keywords"
              onClick={() => onGenerateField(
                "secondary_keywords",
                secondaryKeywords,
                "Return phrases as comma-separated relevant secondary keywords.",
                onSecondaryKeywordsChange,
              )}
            />
          </label>
        </div>
        {fieldGenerationError && (
          <p className="website-page-action-error" role="alert">{fieldGenerationError}</p>
        )}

        <div className="website-seo-dialog-actions">
          <p>Changes are saved with the page. SEO targets are recommendations, not fixed search-engine requirements.</p>
          <button
            className="secondary-button"
            disabled={isValidating}
            onClick={onValidate}
            type="button"
          >
            {isValidating
              ? <><LoaderCircle className="website-creation-spinner" size={14} /> Checking</>
              : <><SearchCheck size={14} /> Run SEO check</>}
          </button>
        </div>

        {report && (
          <section aria-label="SEO validation report" className="website-seo-report">
            <header>
              <span className={`website-seo-status website-seo-status-${report.overall_status}`}>
                {statusLabel(report.overall_status)}
              </span>
              <strong>SEO validation report</strong>
            </header>
            <ul className="website-seo-check-list">
              {report.checks.map((check) => (
                <li className="website-seo-check" key={check.key}>
                  <span className={`website-seo-check-status website-seo-check-status-${check.status}`}>
                    {statusLabel(check.status)}
                  </span>
                  <div>
                    <strong>{check.label}</strong>
                    <p>{check.message}</p>
                    {typeof check.characters === "number" && (
                      <small>{check.characters} characters</small>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {report.recommendations.length > 0 && (
              <div className="website-seo-recommendations">
                <strong>Recommendations</strong>
                <ul>
                  {report.recommendations.map((recommendation, index) => (
                    <li key={`${index}-${recommendation}`}>{recommendation}</li>
                  ))}
                </ul>
              </div>
            )}

            <section className="website-seo-link-review">
              <h3><Link2 size={14} /> Internal link suggestions</h3>
              {report.internal_linking.suggestions.length > 0 ? (
                <ul>
                  {report.internal_linking.suggestions.map((suggestion) => {
                    const target = pages.find(
                      (candidate) =>
                        candidate.id === String(suggestion.target_page_id) &&
                        candidate.status === "published" &&
                        candidate.id !== pageId &&
                        pagePath(candidate) === suggestion.target_path,
                    );
                    const anchorText = anchorTexts[String(suggestion.target_page_id)]
                      ?? suggestion.anchor_text;
                    const alreadyApplied = appliedLinkPageIds.includes(
                      String(suggestion.target_page_id),
                    );

                    return (
                      <li key={suggestion.target_page_id}>
                        <div>
                          <strong>{suggestion.target_page_name}</strong>
                          <small>{suggestion.target_path} · {suggestion.reason}</small>
                        </div>
                        <label>
                          Anchor text
                          <input
                            aria-label={`Anchor text for ${suggestion.target_page_name}`}
                            maxLength={80}
                            onChange={(event) => setAnchorTexts((current) => ({
                              ...current,
                              [String(suggestion.target_page_id)]: event.target.value,
                            }))}
                            value={anchorText}
                          />
                        </label>
                        {target ? (
                          <button
                            className="secondary-button"
                            disabled={alreadyApplied || !anchorText.trim()}
                            onClick={() => onAddLink(target, anchorText.trim())}
                            type="button"
                          >
                            {alreadyApplied ? <><Check size={13} /> Added</> : <><Link2 size={13} /> Add link</>}
                          </button>
                        ) : (
                          <small role="status">Target is no longer published; refresh the report.</small>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p>No contextually relevant published page links were found. No links have been invented.</p>
              )}
              {report.internal_linking.broken_links.length > 0 && (
                <div className="website-seo-link-warning">
                  <strong>Broken internal links</strong>
                  {report.internal_linking.broken_links.map((link, index) => (
                    <p key={`${index}-${link.url}`}>{link.anchor_text || link.url}: {link.reason}</p>
                  ))}
                </div>
              )}
              {report.internal_linking.orphan_pages.length > 0 && (
                <div className="website-seo-link-warning">
                  <strong>Pages without an inbound content or menu link</strong>
                  <p>{report.internal_linking.orphan_pages.map((page) => page.page_name).join(", ")}</p>
                </div>
              )}
            </section>
          </section>
        )}

        <footer className="website-seo-dialog-footer">
          <button className="primary-button" onClick={onClose} type="button">Done</button>
        </footer>
      </section>
    </div>
  );
}
