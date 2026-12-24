"use client";

import Link from "next/link";
import Image from "next/image";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import {
  getPublicWebsiteByHost,
  submitPublicWebsitePostComment,
  defaultWebsiteSinglePostTemplate,
  type PublicWebsiteBlog,
  type PublicWebsiteDesign,
  type PublicWebsiteLayout,
  type Website,
  type WebsitePage,
  type WebsitePost,
  type WebsiteSinglePostSection,
  websiteSinglePostSections,
} from "@/lib/auth-api";
import { WebsitePageBuilderElements } from "@/components/public/WebsitePageSections";
import {
  parseWebsitePageBuilderCustomCode,
  parseWebsitePageBuilderElements,
  parseWebsitePageBuilderShowTitle,
} from "@/lib/website-page-content";
import {
  getWebsiteCustomCodeEntriesFromConfiguration,
  validateWebsiteCustomCode,
  websiteCustomCodeStorageKey,
  type WebsiteCustomCodeEntry,
} from "@/lib/website-custom-code";

function getLogoDimension(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(1, Math.min(512, value))
    : fallback;
}

function getLogoSpacing(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return "0px";
  }
  const spacing = value as Record<string, unknown>;
  return ["top", "right", "bottom", "left"]
    .map((side) => {
      const dimension = spacing[side];
      return `${typeof dimension === "number" && Number.isFinite(dimension)
        ? Math.max(0, Math.min(100, dimension))
        : 0}px`;
    })
    .join(" ");
}

function getLogoSource(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const source = value.trim();
  if (/^https?:\/\//i.test(source)) return source;
  return source.startsWith("/") && !source.startsWith("//") ? source : null;
}

const footerSocialPlatforms = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "youtube", label: "YouTube" },
  { key: "tiktok", label: "TikTok" },
] as const;

function getFooterSocialLinks(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  const links = value as Record<string, unknown>;
  return footerSocialPlatforms.flatMap(({ key, label }) => {
    const url = links[key];
    return typeof url === "string" && /^https?:\/\//i.test(url.trim())
      ? [{ key, label, url: url.trim() }]
      : [];
  });
}

function getMetaContent(value: string, name: string) {
  const tag = value.match(/<meta\b[^>]*>/i)?.[0];
  if (!tag) return null;
  const nameMatch = /\bname\s*=\s*(["'])(.*?)\1/i.exec(tag);
  const contentMatch = /\bcontent\s*=\s*(["'])(.*?)\1/i.exec(tag);
  return nameMatch?.[2].toLowerCase() === name && contentMatch?.[2]
    ? contentMatch[2]
    : null;
}

function installWebsiteCustomCodes(entries: WebsiteCustomCodeEntry[], pageCustomSource = "") {
  const installed: Node[] = [];
  const placed = new Set<string>();
  const existingScripts = () => Array.from(document.scripts);

  function append(element: HTMLElement, key: string, location: WebsiteCustomCodeEntry["location"]) {
    if (placed.has(key)) return;
    element.dataset.onevantaCustomCode = key;
    const target = location === "head" ? document.head : document.body;
    if (location === "body-start") target.insertBefore(element, target.firstChild);
    else target.append(element);
    placed.add(key);
    installed.push(element);
  }

  function addInlineScript(key: string, code: string, location: WebsiteCustomCodeEntry["location"]) {
    const script = document.createElement("script");
    script.textContent = code;
    append(script, key, location);
  }

  function addExternalScript(
    key: string,
    src: string,
    location: WebsiteCustomCodeEntry["location"],
  ) {
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    script.onerror = () => console.error(`Could not load website integration script: ${src}`);
    append(script, key, location);
  }

  const activeEntries = entries.filter((entry) => entry.status === "installed" || entry.status === "verified");
  const customSource = activeEntries
    .filter((entry) => entry.key === "custom-html" || entry.key === "custom-javascript")
    .map((entry) => entry.value.toLocaleLowerCase())
    .concat(pageCustomSource.toLocaleLowerCase())
    .join("\n");
  const gtmEntries = activeEntries.filter((entry) => entry.key === "gtm-head" || entry.key === "gtm-body");
  const gtmIds = new Set(gtmEntries.flatMap((entry) => {
    const id = entry.value.match(/GTM-[A-Z0-9]+/i)?.[0].toUpperCase();
    return id ? [id] : [];
  }));
  const gtmEntry = gtmIds.size <= 1 ? gtmEntries[0] : undefined;
  if (gtmIds.size > 1) {
    console.error("Skipped GTM installation because its head and body codes use different container IDs.");
  }
  const gtmId = gtmEntry?.value.match(/GTM-[A-Z0-9]+/i)?.[0];
  if (gtmId) {
    const gtmScriptExists = existingScripts().some((script) =>
      script.src.includes(`googletagmanager.com/gtm.js?id=${gtmId}`),
    );
    if (
      activeEntries.some((entry) => entry.key === "gtm-head") &&
      !gtmScriptExists &&
      !customSource.includes(gtmId.toLocaleLowerCase())
    ) {
      addInlineScript(
        "gtm-head",
        `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!=='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`,
        "head",
      );
    }
    if (activeEntries.some((entry) => entry.key === "gtm-body")) {
      const noScript = document.createElement("noscript");
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`;
      iframe.height = "0";
      iframe.width = "0";
      iframe.style.display = "none";
      iframe.style.visibility = "hidden";
      iframe.title = "Google Tag Manager";
      noScript.append(iframe);
      const bodyTagExists = document.querySelector<HTMLIFrameElement>(
        `iframe[src="https://www.googletagmanager.com/ns.html?id=${gtmId}"]`,
      );
      if (!bodyTagExists) append(noScript, "gtm-body", "body-start");
    }
  }

  for (const entry of activeEntries) {
    const validationError = validateWebsiteCustomCode(entry.key, entry.value);
    if (validationError) {
      console.error(`Skipped invalid ${entry.key} website code: ${validationError}`);
      continue;
    }

    switch (entry.key) {
      case "search-console": {
        const content = getMetaContent(entry.value, "google-site-verification");
        if (content) {
          const existingMeta = document.querySelector<HTMLMetaElement>('meta[name="google-site-verification"]');
          if (!existingMeta) {
            const meta = document.createElement("meta");
            meta.name = "google-site-verification";
            meta.content = content;
            append(meta, entry.key, "head");
          } else if (existingMeta.content !== content) {
            console.error("Kept the existing Google verification tag instead of replacing it.");
          }
        }
        break;
      }
      case "gtm-head":
      case "gtm-body":
        break;
      case "ga4": {
        const id = entry.value.match(/G-[A-Z0-9]{6,}/i)?.[0];
        if (!id) break;
        if (customSource.includes(id.toLocaleLowerCase())) break;
        const gtagScriptExists = existingScripts().some((script) =>
          script.src.includes("googletagmanager.com/gtag/js"),
        );
        const sameMeasurementExists = existingScripts().some((script) =>
          script.src.includes(`googletagmanager.com/gtag/js?id=${id}`),
        );
        if (!gtagScriptExists) {
          addExternalScript(`ga4-loader`, `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`, "head");
        }
        if (sameMeasurementExists) break;
        addInlineScript(
          "ga4-config",
          `window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');`,
          entry.location,
        );
        break;
      }
      case "meta-pixel": {
        const id = entry.value.match(/\d{5,20}/)?.[0];
        if (!id) break;
        if (customSource.includes(id)) break;
        if ("fbq" in window) break;
        addInlineScript(
          entry.key,
          `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${id}');fbq('track','PageView');`,
          entry.location,
        );
        break;
      }
      case "clarity": {
        const id = entry.value.match(/clarity\.ms\/tag\/([a-z0-9-]{5,40})/i)?.[1] ?? entry.value.trim();
        if (customSource.includes(id.toLocaleLowerCase())) break;
        const clarityScriptExists = existingScripts().some((script) =>
          script.src.includes(`clarity.ms/tag/${id}`),
        );
        if (/^[a-z0-9-]{5,40}$/i.test(id) && !clarityScriptExists) {
          addExternalScript(entry.key, `https://www.clarity.ms/tag/${encodeURIComponent(id)}`, entry.location);
        }
        break;
      }
      case "pinterest": {
        const content = getMetaContent(entry.value, "p:domain_verify");
        if (content) {
          const existingMeta = document.querySelector<HTMLMetaElement>('meta[name="p:domain_verify"]');
          if (!existingMeta) {
            const meta = document.createElement("meta");
            meta.name = "p:domain_verify";
            meta.content = content;
            append(meta, entry.key, "head");
          } else if (existingMeta.content !== content) {
            console.error("Kept the existing Pinterest verification tag instead of replacing it.");
          }
        }
        break;
      }
      case "custom-html": {
        const template = document.createElement("template");
        template.innerHTML = entry.value;
        template.content.querySelectorAll("script,iframe,object,embed,base,meta[http-equiv='refresh']").forEach((node) => node.remove());
        template.content.querySelectorAll("*").forEach((element) => {
          [...element.attributes].forEach((attribute) => {
            if (
              /^on/i.test(attribute.name) ||
              /^(srcdoc)$/i.test(attribute.name) ||
              (/^(href|src|action|formaction|xlink:href|srcset)$/i.test(attribute.name) &&
                /(?:^|[\s,])(?:javascript|vbscript)\s*:|data\s*:\s*text\/html/i.test(attribute.value)) ||
              (/^style$/i.test(attribute.name) && /(expression\s*\(|javascript\s*:|@import)/i.test(attribute.value))
            ) {
              element.removeAttribute(attribute.name);
            }
          });
        });
        const target = entry.location === "head" ? document.head : document.body;
        const fragment = template.content;
        const nodes = [...fragment.childNodes];
        if (entry.location === "body-start") target.prepend(fragment);
        else target.append(fragment);
        nodes.forEach((node) => installed.push(node));
        break;
      }
      case "custom-css": {
        const style = document.createElement("style");
        style.textContent = entry.value;
        append(style, entry.key, entry.location);
        break;
      }
      case "custom-javascript":
        addInlineScript(entry.key, entry.value, entry.location);
        break;
    }
  }

  return () => installed.forEach((node) => node.parentNode?.removeChild(node));
}

function updateMetaTag(
  attribute: "name" | "property",
  key: string,
  content: string,
) {
  const meta = document.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );
  if (!content) {
    meta?.remove();
    return;
  }
  const tag = meta ?? document.createElement("meta");
  tag.setAttribute(attribute, key);
  tag.content = content;
  if (!meta) document.head.append(tag);
}

function getPublicHttpUrl(value: string) {
  if (value.trim().startsWith("//")) return "";
  try {
    const url = new URL(value, window.location.origin);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function isWebsiteSinglePostSection(value: unknown): value is WebsiteSinglePostSection {
  return websiteSinglePostSections.some((section) => section.key === value);
}

function PublicPostBlocks({ post }: { post: WebsitePost }) {
  return (
    <div className="public-blog-content">
      {/* The public API sanitizes rich-text HTML before returning these blocks. */}
      {post.content.map((block) => {
        if (block.type === "paragraph") {
          return (
            <div
              className="public-blog-content-block"
              dangerouslySetInnerHTML={{ __html: block.text }}
              key={block.id}
            />
          );
        }
        if (block.type === "heading") {
          const Heading = block.level === 2 ? "h2" : block.level === 3 ? "h3" : "h4";
          return <Heading key={block.id}>{block.text}</Heading>;
        }
        if (block.type === "quote") {
          return <blockquote dangerouslySetInnerHTML={{ __html: block.text }} key={block.id} />;
        }
        if (block.type === "separator") return <hr key={block.id} />;
        if (block.type === "list") {
          return <ul key={block.id}>{block.items.map((item, index) => <li key={`${block.id}-${index}`}>{item}</li>)}</ul>;
        }
        if (block.type === "image") {
          const src = getPublicHttpUrl(block.src);
          if (!src) return null;
          return (
            <figure key={block.id}>
              <Image alt={block.alt} height={900} src={src} unoptimized width={1400} />
              {block.caption && <figcaption>{block.caption}</figcaption>}
            </figure>
          );
        }
        if (block.type !== "button") return null;
        const href = getPublicHttpUrl(block.url);
        return href ? <a className="public-blog-button" href={href} key={block.id}>{block.label}</a> : null;
      })}
    </div>
  );
}

export default function PublicWebsiteEntry({
  marketingContent,
  requestedPath,
  pagePreview,
}: {
  marketingContent?: ReactNode;
  requestedPath?: string;
  pagePreview?: { website: Website; page: WebsitePage };
}) {
  const [result, setResult] = useState<{
    website: Website;
    page: WebsitePage | null;
    design: PublicWebsiteDesign | null;
    layout: PublicWebsiteLayout | null;
    blog: PublicWebsiteBlog | null;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [commentForm, setCommentForm] = useState({ author_name: "", author_email: "", body: "" });
  const [commentNotice, setCommentNotice] = useState<string | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);
  const customCodeSettingValue =
    result?.design?.header_overrides?.[websiteCustomCodeStorageKey] ??
    result?.layout?.header?.configuration[websiteCustomCodeStorageKey];
  const customCodeWebsiteId = result?.website.id;
  const pageCustomCode = result?.page
    ? parseWebsitePageBuilderCustomCode(result.page.content)
    : null;
  const pageCustomSource = pageCustomCode
    ? `${pageCustomCode.html}\n${pageCustomCode.javascript}`
    : "";

  useEffect(() => {
    let active = true;

    const previewHost = pagePreview
      ? new URL(pagePreview.website.url).hostname
      : window.location.hostname;
    getPublicWebsiteByHost(
      previewHost,
      pagePreview?.page.path ?? requestedPath ?? window.location.pathname,
    )
      .then((publicResult) => {
        if (!active) return;
        if (pagePreview) {
          setResult({
            website: publicResult?.website ?? pagePreview.website,
            page: pagePreview.page,
            design: publicResult?.design ?? null,
            layout: publicResult?.layout ?? null,
            blog: publicResult?.blog ?? null,
          });
        } else if (publicResult) {
          setResult(publicResult);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setHasError(true);
          console.error("Could not resolve the public website page.", loadError);
          if (pagePreview) {
            setResult({
              website: pagePreview.website,
              page: pagePreview.page,
              design: null,
              layout: null,
              blog: null,
            });
          }
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pagePreview, requestedPath]);

  useEffect(() => {
    if (!result) return;

    const page = result.page;
    const blogPost = result.blog?.mode === "post" ? result.blog.post : null;
    const title = page?.seoTitle?.trim() || blogPost?.seoTitle?.trim() ||
      page?.title || blogPost?.title ||
      (result.blog?.mode === "listing" ? `Blog | ${result.website.name}` : result.website.name);
    const description = page?.metaDescription?.trim() || blogPost?.metaDescription?.trim() ||
      blogPost?.excerpt || result.website.description?.trim() || "";
    const openGraphTitle = page?.openGraphTitle?.trim() || title;
    const openGraphDescription = page?.openGraphDescription?.trim() || description;
    const featuredImage = getPublicHttpUrl(page?.featuredImage?.trim() || blogPost?.featuredImage?.trim() || "");
    const openGraphImage = getPublicHttpUrl(page?.openGraphImage?.trim() || "") || featuredImage;
    const twitterTitle = page?.twitterTitle?.trim() || openGraphTitle;
    const twitterDescription = page?.twitterDescription?.trim() || openGraphDescription;
    const twitterImage = getPublicHttpUrl(page?.twitterImage?.trim() || "") ||
      openGraphImage || featuredImage;
    const canonical = getPublicHttpUrl(page?.canonicalUrl?.trim() || "") ||
      getPublicHttpUrl(page?.path ?? window.location.pathname) ||
      window.location.href;

    document.title = title;
    updateMetaTag("name", "description", description);
    updateMetaTag("name", "robots", page?.indexable === false ? "noindex,follow" : "index,follow");
    updateMetaTag("property", "og:title", openGraphTitle);
    updateMetaTag("property", "og:description", openGraphDescription);
    updateMetaTag("property", "og:url", canonical);
    updateMetaTag("property", "og:image", openGraphImage);
    updateMetaTag("name", "twitter:card", twitterImage ? "summary_large_image" : "summary");
    updateMetaTag("name", "twitter:title", twitterTitle);
    updateMetaTag("name", "twitter:description", twitterDescription);
    updateMetaTag("name", "twitter:image", twitterImage);

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.rel = "canonical";
      document.head.append(canonicalLink);
    }
    canonicalLink.href = canonical;

    const existingSchema = document.querySelector<HTMLScriptElement>("script[data-page-schema]");
    const schemaMarkup = page?.schemaMarkup?.trim() ?? "";
    if (!schemaMarkup) {
      existingSchema?.remove();
      return;
    }
    try {
      const schema: unknown = JSON.parse(schemaMarkup);
      if (!schema || typeof schema !== "object") {
        throw new Error("Page schema must be a JSON object.");
      }
      const schemaScript = existingSchema ?? document.createElement("script");
      schemaScript.type = "application/ld+json";
      schemaScript.dataset.pageSchema = "true";
      schemaScript.textContent = JSON.stringify(schema);
      if (!existingSchema) document.head.append(schemaScript);
    } catch (schemaError: unknown) {
      existingSchema?.remove();
      console.error("Could not apply page schema markup.", schemaError);
    }
  }, [result]);

  useEffect(() => {
    if (customCodeSettingValue === undefined || !customCodeWebsiteId) return;
    try {
      const entries = getWebsiteCustomCodeEntriesFromConfiguration({
        [websiteCustomCodeStorageKey]: customCodeSettingValue,
      }).filter((entry) => {
        if (entry.websiteId !== customCodeWebsiteId) {
          console.error("Skipped custom code that belongs to a different website.");
          return false;
        }
        return true;
      });
      return installWebsiteCustomCodes(entries, pageCustomSource);
    } catch (codeError: unknown) {
      console.error("Could not apply website custom code.", codeError);
    }
  }, [customCodeSettingValue, customCodeWebsiteId, pageCustomSource]);

  async function loadMorePosts() {
    if (!result?.blog || result.blog.mode !== "listing" || !result.blog.pagination?.hasMore) return;
    setIsLoadingMore(true);
    try {
      const path = pagePreview?.page.path ?? requestedPath ?? window.location.pathname;
      const host = pagePreview ? new URL(pagePreview.website.url).hostname : window.location.hostname;
      const next = await getPublicWebsiteByHost(host, path, result.blog.pagination.currentPage + 1);
      const nextBlog = next?.blog;
      if (!nextBlog || nextBlog.mode !== "listing") {
        throw new Error("The next page of blog posts could not be loaded.");
      }
      setResult((current) => {
        if (!current?.blog || current.blog.mode !== "listing") return current;
        const existingIds = new Set((current.blog.posts ?? []).map((post) => post.id));
        return {
          ...current,
          blog: {
            ...current.blog,
            posts: [
              ...(current.blog.posts ?? []),
              ...(nextBlog.posts ?? []).filter((post) => !existingIds.has(post.id)),
            ],
            pagination: nextBlog.pagination,
          },
        };
      });
    } catch (loadError: unknown) {
      setCommentError(loadError instanceof Error ? loadError.message : "Could not load more posts.");
    } finally {
      setIsLoadingMore(false);
    }
  }

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const post = result?.blog?.mode === "post" ? result.blog.post : null;
    if (!post) return;
    setCommentError(null);
    setCommentNotice(null);
    try {
      const response = await submitPublicWebsitePostComment(
        window.location.hostname,
        post.slug,
        {
          author_name: commentForm.author_name.trim(),
          author_email: commentForm.author_email.trim(),
          body: commentForm.body.trim(),
        },
      );
      setCommentForm({ author_name: "", author_email: "", body: "" });
      setCommentNotice(response.message || "Your comment is waiting for approval.");
    } catch (submitError: unknown) {
      setCommentError(submitError instanceof Error ? submitError.message : "Could not submit your comment.");
    }
  }

  if (!result) {
    if (marketingContent) return marketingContent;

    return (
      <main className="public-website-entry">
        <article className="public-website-card" aria-live="polite">
          <h1>
            {isLoading
              ? "Loading website..."
              : hasError
                ? "We couldn't load this website."
                : "This website or page isn't available."}
          </h1>
        </article>
      </main>
    );
  }

  const { website, page } = result;
  const blog = result.blog;
  const blogPost = blog?.mode === "post" ? blog.post : null;
  const configuredPostSections = result.design?.single_post_template?.sections;
  const singlePostSections = Array.isArray(configuredPostSections)
    ? configuredPostSections.filter(isWebsiteSinglePostSection)
    : [...defaultWebsiteSinglePostTemplate.sections];
  if (!singlePostSections.includes("title")) singlePostSections.unshift("title");
  if (!singlePostSections.includes("content")) singlePostSections.push("content");
  const titleBanner = result.design?.single_post_template?.title_banner ??
    defaultWebsiteSinglePostTemplate.title_banner;
  const theme = result.design?.theme?.configuration;
  const header = result.layout?.header;
  const footer = result.layout?.footer;
  const headerConfiguration = header?.configuration;
  const footerConfiguration = footer?.configuration;
  const publicColor = (
    configuration: Record<string, unknown> | undefined,
    key: string,
    fallback: string,
  ) => {
    const value = configuration?.[key];
    return typeof value === "string" ? value : fallback;
  };
  const primaryColor = publicColor(theme, "primaryColor", "#157e70");
  const logoWidth = getLogoDimension(headerConfiguration?.logoWidth, 36);
  const logoHeight = getLogoDimension(headerConfiguration?.logoHeight, 36);
  const logoSource = getLogoSource(headerConfiguration?.logoUrl);
  const footerLogoWidth = getLogoDimension(footerConfiguration?.logoWidth, 36);
  const footerLogoHeight = getLogoDimension(footerConfiguration?.logoHeight, 36);
  const publicStyle = {
    "--public-primary": primaryColor,
    "--public-background": publicColor(theme, "backgroundColor", "#ffffff"),
    "--public-surface": publicColor(theme, "surfaceColor", "#f7f9f8"),
    "--public-text": publicColor(theme, "textColor", "#1c302c"),
    "--public-heading": publicColor(theme, "headingColor", "#1c302c"),
    "--public-link": publicColor(theme, "linkColor", primaryColor),
    "--public-button": publicColor(theme, "buttonColor", primaryColor),
    "--public-accent": publicColor(theme, "accentColor", "#e9f5f2"),
    "--public-header-background": publicColor(headerConfiguration, "backgroundColor", publicColor(theme, "backgroundColor", "#ffffff")),
    "--public-header-text": publicColor(headerConfiguration, "textColor", publicColor(theme, "textColor", "#1c302c")),
    "--public-header-link": publicColor(headerConfiguration, "linkColor", primaryColor),
    "--public-header-button": publicColor(headerConfiguration, "buttonColor", primaryColor),
    "--public-header-button-text": publicColor(headerConfiguration, "buttonTextColor", "#ffffff"),
    "--public-logo-width": `${logoWidth}px`,
    "--public-logo-height": `${logoHeight}px`,
    "--public-logo-margin": getLogoSpacing(headerConfiguration?.logoMargin),
    "--public-logo-padding": getLogoSpacing(headerConfiguration?.logoPadding),
    "--public-footer-background": publicColor(footerConfiguration, "backgroundColor", "#172e2a"),
    "--public-footer-text": publicColor(footerConfiguration, "textColor", "#eaf3f0"),
    "--public-footer-link": publicColor(footerConfiguration, "linkColor", "#b7dfd2"),
    "--public-footer-logo-width": `${footerLogoWidth}px`,
    "--public-footer-logo-height": `${footerLogoHeight}px`,
    "--public-footer-logo-margin": getLogoSpacing(footerConfiguration?.logoMargin),
    "--public-footer-logo-padding": getLogoSpacing(footerConfiguration?.logoPadding),
  } as CSSProperties;
  const copyrightTemplate = typeof footerConfiguration?.copyrightTemplate === "string"
    ? footerConfiguration.copyrightTemplate
    : "© {CURRENT_YEAR} {WEBSITE_NAME}. All Rights Reserved. | Powered by 1Vanta";
  const copyright = copyrightTemplate
    .replaceAll("{CURRENT_YEAR}", String(new Date().getFullYear()))
    .replaceAll("{WEBSITE_NAME}", website.name);
  const poweredCopyright = footerConfiguration?.showPoweredBy === false
    ? copyright.replace(/\s*\|\s*Powered by 1Vanta/gi, "")
    : copyright;
  const footerColumns = footerConfiguration?.layout === "two-columns"
    ? "two"
    : footerConfiguration?.layout === "four-columns"
      ? "four"
      : "three";
  const headerMenu = result.design?.header_menu ?? [];
  const footerMenu = result.design?.footer_menu ?? [];
  const footerLogoSource = getLogoSource(footerConfiguration?.logoUrl);
  const footerDescription = typeof footerConfiguration?.description === "string"
    ? footerConfiguration.description
    : website.description || "Welcome to our website.";
  const footerContactEmail = typeof footerConfiguration?.contactEmail === "string"
    ? footerConfiguration.contactEmail
    : "";
  const footerContactPhone = typeof footerConfiguration?.contactPhone === "string"
    ? footerConfiguration.contactPhone
    : "";
  const footerContactWhatsApp = typeof footerConfiguration?.contactWhatsApp === "string"
    ? footerConfiguration.contactWhatsApp
    : "";
  const footerContactWhatsAppDigits = footerContactWhatsApp.replace(/\D/g, "");
  const footerContactAddress = typeof footerConfiguration?.contactAddress === "string"
    ? footerConfiguration.contactAddress
    : "";
  const footerSocialLinks = getFooterSocialLinks(footerConfiguration?.socialLinks);
  const contactPage = footerMenu.find((item) =>
    /contact/i.test(`${item.label} ${item.path}`),
  );
  const actionHref = headerMenu.find((item) => item.path === "/contact")?.path
    ?? headerMenu[0]?.path
    ?? "/";
  const sidebarPostSections = new Set<WebsiteSinglePostSection>(["metadata", "categories", "tags"]);
  const enabledSidebarSections = new Set<WebsiteSinglePostSection>(blogPost?.layout.sidebar_sections ?? []);
  const hasPostSidebar = Boolean(
    blogPost?.layout.sidebar_enabled &&
    ((singlePostSections.includes("metadata") && enabledSidebarSections.has("metadata") && (blogPost.publishedAt || blogPost.authorName)) ||
      (singlePostSections.includes("categories") && enabledSidebarSections.has("categories") && blogPost.categories.length) ||
      (singlePostSections.includes("tags") && enabledSidebarSections.has("tags") && blogPost.tags.length)),
  );
  const renderPostSection = (postSection: WebsiteSinglePostSection, post: WebsitePost) => {
    switch (postSection) {
      case "title": {
        const titleImage = getLogoSource(
          post.layout.hero_background_image ?? post.featuredImage ?? titleBanner.background_image ?? "",
        );
        const bannerBackgroundColor = post.layout.hero_background_color ?? titleBanner.background_color;
        const bannerTextColor = post.layout.hero_text_color ?? titleBanner.text_color;
        const bannerOverlayColor = post.layout.hero_overlay_color ?? titleBanner.overlay_color;
        const bannerOverlayOpacity = post.layout.hero_overlay_opacity ?? titleBanner.overlay_opacity;
        const bannerVerticalPadding = post.layout.hero_vertical_padding ?? titleBanner.vertical_padding;
        return (
          <header
            className={`public-blog-title-banner${titleImage ? " has-background-image" : ""}`}
            key={postSection}
            style={{
              "--public-blog-title-background": bannerBackgroundColor,
              "--public-blog-title-color": bannerTextColor,
              "--public-blog-title-padding": `${bannerVerticalPadding}px`,
              "--public-blog-title-overlay-color": bannerOverlayColor ?? "#000000",
              "--public-blog-title-overlay-opacity": (bannerOverlayOpacity ?? 45) / 100,
            } as CSSProperties}
          >
            {titleImage && (
              <Image
                alt=""
                className="public-blog-title-image"
                fill
                sizes="100vw"
                src={titleImage}
                unoptimized
              />
            )}
            <h1>{post.title}</h1>
          </header>
        );
      }
      case "metadata":
        return post.publishedAt || post.authorName ? (
          <section className="public-blog-sidebar-section" key={postSection}>
            <h2>Post details</h2>
            <div className="public-blog-post-meta">
              {post.authorName && <span className="public-blog-author">By {post.authorName}</span>}
              {post.publishedAt && <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString()}</time>}
            </div>
          </section>
        ) : null;
      case "excerpt":
        return post.excerpt
          ? <p className="public-blog-post-excerpt" key={postSection}>{post.excerpt}</p>
          : null;
      case "categories":
        return post.categories.length > 0
          ? (
            <section className="public-blog-sidebar-section" key={postSection}>
              <h2>Categories</h2>
              <div className="public-blog-taxonomy">{post.categories.map((category) => <span key={category}>{category}</span>)}</div>
            </section>
          )
          : null;
      case "content":
        return <PublicPostBlocks key={postSection} post={post} />;
      case "tags":
        return post.tags.length > 0
          ? (
            <section className="public-blog-sidebar-section" key={postSection}>
              <h2>Tags</h2>
              <div className="public-blog-taxonomy public-blog-tags">{post.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div>
            </section>
          )
          : null;
      case "comments":
        return post.allowComments ? (
          <section className="public-blog-comments" key={postSection}>
            <h2>Comments</h2>
            {(blog?.comments ?? []).length > 0 ? (
              <div className="public-blog-approved-comments">
                {(blog?.comments ?? []).map((comment) => (
                  <div key={comment.id}>
                    <strong>{comment.authorName}</strong>
                    {comment.createdAt && <time dateTime={comment.createdAt}>{new Date(comment.createdAt).toLocaleDateString()}</time>}
                    <p>{comment.body}</p>
                  </div>
                ))}
              </div>
            ) : <p className="public-blog-no-comments">No approved comments yet.</p>}
          </section>
        ) : null;
      case "comment_form":
        return post.allowComments ? (
          <form className="public-blog-comment-form" key={postSection} onSubmit={(event) => void submitComment(event)}>
            <h3>Leave a comment</h3>
            <label>Name<input autoComplete="name" maxLength={120} onChange={(event) => setCommentForm((current) => ({ ...current, author_name: event.target.value }))} required value={commentForm.author_name} /></label>
            <label>Email<input autoComplete="email" maxLength={254} onChange={(event) => setCommentForm((current) => ({ ...current, author_email: event.target.value }))} required type="email" value={commentForm.author_email} /></label>
            <label>Comment<textarea maxLength={5000} onChange={(event) => setCommentForm((current) => ({ ...current, body: event.target.value }))} required value={commentForm.body} /></label>
            {commentError && <p className="public-blog-form-error" role="alert">{commentError}</p>}
            {commentNotice && <p className="public-blog-form-success" role="status">{commentNotice}</p>}
            <button className="public-blog-load-more" type="submit">Submit for approval</button>
            <small>Comments are reviewed before they appear publicly. Your email will not be shown.</small>
          </form>
        ) : null;
      case "back_link":
        return <Link className="public-blog-back" href="/blog" key={postSection} prefetch={false}>← All articles</Link>;
      default:
        return null;
    }
  };

  return (
    <main className="public-website-entry" style={publicStyle}>
      <header
        className={`public-website-header public-header-${String(headerConfiguration?.layout ?? "logo-left-navigation-right")} public-logo-${String(headerConfiguration?.logoPlacement ?? "left")} public-name-${String(headerConfiguration?.websiteNamePlacement ?? "beside-logo")}`}
        dir={String(headerConfiguration?.direction ?? "ltr")}
      >
        <Link className="public-website-brand" href="/" prefetch={false}>
          {headerConfiguration?.showLogo !== false && (
            logoSource
              ? <Image alt="" className="public-website-logo-image" height={logoHeight} src={logoSource} unoptimized width={logoWidth} />
              : <span className="public-website-logo-mark" aria-hidden="true">1</span>
          )}
          {headerConfiguration?.websiteNamePlacement !== "hidden" && <span>{website.name}</span>}
        </Link>
        <button
          aria-expanded={mobileNavigationOpen}
          aria-label={mobileNavigationOpen ? "Close navigation" : "Open navigation"}
          className="public-website-mobile-menu"
          onClick={() => setMobileNavigationOpen((open) => !open)}
          type="button"
        >
          {mobileNavigationOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
        <nav className={`public-website-navigation${mobileNavigationOpen ? " is-open" : ""}`} aria-label="Website pages">
          {headerMenu.map((item) => (
            <Link
              href={item.path}
              key={item.page_id}
              onClick={() => setMobileNavigationOpen(false)}
              prefetch={false}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {headerConfiguration?.layout === "logo-navigation-action" && (
          <Link className="public-website-action" href={actionHref} prefetch={false}>
            Get started
          </Link>
        )}
      </header>
      <article className={`public-website-card${blog?.mode === "post" ? " public-website-card-post" : ""}`}>
        {blog?.mode === "listing" ? (
          <div className="public-blog-listing">
            <header>
              <span className="public-blog-eyebrow">ARTICLES</span>
              <h1>Blog</h1>
              {website.description && <p>{website.description}</p>}
            </header>
            {(blog.posts ?? []).length > 0 ? (
              <div className="public-blog-post-list">
                {(blog.posts ?? []).map((post) => {
                  const image = getPublicHttpUrl(post.featuredImage ?? "");
                  return (
                    <div className="public-blog-listing-post" key={post.id}>
                      {image && (
                        <Link className="public-blog-listing-image" href={`/blog/${encodeURIComponent(post.slug)}`} prefetch={false}>
                          <Image alt={post.featuredImageAlt ?? ""} height={540} src={image} unoptimized width={900} />
                        </Link>
                      )}
                      <div>
                        {post.publishedAt && <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString()}</time>}
                        <h2><Link href={`/blog/${encodeURIComponent(post.slug)}`} prefetch={false}>{post.title}</Link></h2>
                        {post.excerpt && <p>{post.excerpt}</p>}
                        {post.categories.length > 0 && <div className="public-blog-taxonomy">{post.categories.map((category) => <span key={category}>{category}</span>)}</div>}
                        <Link className="public-blog-read-more" href={`/blog/${encodeURIComponent(post.slug)}`} prefetch={false}>Read article <span aria-hidden="true">→</span></Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : <p className="public-website-message">No articles have been published yet.</p>}
            {commentError && <p className="public-blog-form-error" role="alert">{commentError}</p>}
            {blog.pagination?.hasMore && (
              <button className="public-blog-load-more" disabled={isLoadingMore} onClick={() => void loadMorePosts()} type="button">
                {isLoadingMore ? "Loading..." : "Load more articles"}
              </button>
            )}
          </div>
        ) : blog?.mode === "post" ? (
          blogPost ? (
            <div className="public-blog-post">
              {renderPostSection("title", blogPost)}
              <div
                className={`public-blog-post-layout${blogPost.layout.content_width === "fluid" ? " is-fluid" : ""}${hasPostSidebar ? " has-sidebar" : ""}`}
                style={{ "--public-blog-sidebar-max-width": `${blogPost.layout.sidebar_width}px` } as CSSProperties}
              >
                <div className="public-blog-post-main">
                  {singlePostSections
                    .filter((section) => section !== "title" && !sidebarPostSections.has(section))
                    .map((section) => renderPostSection(section, blogPost))}
                </div>
                {hasPostSidebar && (
                  <aside aria-label="Post details" className="public-blog-post-sidebar">
                    {singlePostSections
                      .filter((section) => sidebarPostSections.has(section) && enabledSidebarSections.has(section))
                      .map((section) => renderPostSection(section, blogPost))}
                  </aside>
                )}
              </div>
            </div>
          ) : (
            <div className="public-blog-not-found"><h1>Article not found</h1><p>This article may have been removed or is not published.</p><Link href="/blog" prefetch={false}>Browse all articles</Link></div>
          )
        ) : (!page || parseWebsitePageBuilderShowTitle(page.content)) && (
          <h1>{page?.title ?? website.name}</h1>
        )}
        {page ? (
          <WebsitePageBuilderElements
            customCode={parseWebsitePageBuilderCustomCode(page.content)}
            elements={parseWebsitePageBuilderElements(page.content)}
          />
        ) : !blog ? (
          <p className="public-website-message">This page is not available or has not been published.</p>
        ) : null}
      </article>
      <footer className="public-website-footer" dir={String(footerConfiguration?.direction ?? "ltr")}>
        <div className={`public-website-footer-columns public-footer-columns-${footerColumns}`}>
          {footerConfiguration?.logoSection !== false && (
            <section>
              {footerConfiguration?.showLogo !== false && (
                <Link className="public-website-footer-brand" href="/" prefetch={false}>
                  {footerLogoSource
                    ? <Image alt={website.name} className="public-website-footer-logo-image" height={footerLogoHeight} src={footerLogoSource} unoptimized width={footerLogoWidth} />
                    : <strong>{website.name}</strong>}
                </Link>
              )}
              {footerDescription && <span>{footerDescription}</span>}
            </section>
          )}
          {footerConfiguration?.navigationSections !== false && (
            <section>
              <strong>Explore</strong>
              {footerMenu.map((item) => (
                <Link href={item.path} key={item.page_id} prefetch={false}>{item.label}</Link>
              ))}
            </section>
          )}
          {footerConfiguration?.contactSection !== false && (
            <section>
              <strong>Contact</strong>
              {footerContactEmail && <a href={`mailto:${footerContactEmail}`}>{footerContactEmail}</a>}
              {footerContactWhatsApp && (footerContactWhatsAppDigits.length >= 7
                ? (
                    <a
                      href={`https://wa.me/${footerContactWhatsAppDigits}`}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      WhatsApp: {footerContactWhatsApp}
                    </a>
                  )
                : <span>WhatsApp: {footerContactWhatsApp}</span>)}
              {footerContactPhone && <a href={`tel:${footerContactPhone}`}>{footerContactPhone}</a>}
              {footerContactAddress && <span className="public-website-footer-address">{footerContactAddress}</span>}
              {!footerContactEmail && !footerContactWhatsApp && !footerContactPhone && !footerContactAddress && contactPage && (
                <Link href={contactPage.path} prefetch={false}>Get in touch</Link>
              )}
            </section>
          )}
          {footerConfiguration?.socialSection === true && (
            <section>
              <strong>Connect</strong>
              {footerSocialLinks.length > 0
                ? footerSocialLinks.map(({ key, label, url }) => (
                    <a href={url} key={key} rel="noopener noreferrer" target="_blank">{label}</a>
                  ))
                : <span>Follow us</span>}
            </section>
          )}
        </div>
        <div className="public-website-copyright">{poweredCopyright}</div>
      </footer>
    </main>
  );
}
