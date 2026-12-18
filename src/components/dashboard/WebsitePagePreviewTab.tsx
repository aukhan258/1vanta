"use client";

import { useEffect, useState } from "react";
import PublicWebsiteEntry from "@/components/public/PublicWebsiteEntry";
import type { Website, WebsitePage } from "@/lib/auth-api";

type PreviewSnapshot = {
  website: Website;
  page: WebsitePage;
};

export default function WebsitePagePreviewTab({ token }: { token: string }) {
  const [snapshot, setSnapshot] = useState<PreviewSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      if (!/^[\da-f-]{36}$/i.test(token)) {
        setError("This preview link is invalid or has expired. Reopen preview from the builder.");
        return;
      }

      try {
        const storageKey = `website-page-preview:${token}`;
        const serialized = window.localStorage.getItem(storageKey);
        window.localStorage.removeItem(storageKey);
        if (!serialized) {
          setError("This preview is no longer available. Reopen preview from the builder.");
          return;
        }
        const value: unknown = JSON.parse(serialized);
        const website =
          value && typeof value === "object" && "website" in value
            ? value.website
            : null;
        const page =
          value && typeof value === "object" && "page" in value
            ? value.page
            : null;
        if (
          !website ||
          typeof website !== "object" ||
          !("id" in website) ||
          typeof website.id !== "string" ||
          !("name" in website) ||
          typeof website.name !== "string" ||
          !("url" in website) ||
          typeof website.url !== "string" ||
          !page ||
          typeof page !== "object" ||
          !("id" in page) ||
          typeof page.id !== "string" ||
          !("websiteId" in page) ||
          typeof page.websiteId !== "string" ||
          !("title" in page) ||
          typeof page.title !== "string" ||
          !("slug" in page) ||
          typeof page.slug !== "string" ||
          !("content" in page) ||
          typeof page.content !== "string" ||
          ("path" in page && typeof page.path !== "string")
        ) {
          setError("The page preview data is invalid. Reopen preview from the builder.");
          return;
        }
        const pagePath =
          "path" in page && typeof page.path === "string" ? page.path : undefined;
        setSnapshot({
          website: {
            id: website.id,
            name: website.name,
            url: website.url,
          },
          page: {
            id: page.id,
            websiteId: page.websiteId,
            title: page.title,
            slug: page.slug,
            path: pagePath,
            content: page.content,
          },
        });
      } catch {
        setError("Could not load this page preview. Reopen preview from the builder.");
      }
    });
    return () => {
      active = false;
    };
  }, [token]);

  if (error) {
    return (
      <main className="website-page-preview-tab">
        <p className="website-page-preview-tab-error" role="alert">{error}</p>
      </main>
    );
  }
  if (!snapshot) {
    return (
      <main className="website-page-preview-tab">
        <p role="status">Loading page preview...</p>
      </main>
    );
  }

  return <PublicWebsiteEntry pagePreview={snapshot} requestedPath={snapshot.page.path} />;
}
