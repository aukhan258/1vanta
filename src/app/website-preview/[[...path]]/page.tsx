import type { Metadata } from "next";
import { headers } from "next/headers";
import PublicWebsiteEntry from "@/components/public/PublicWebsiteEntry";

type WebsitePreviewProps = {
  params: Promise<{ path?: string[] }>;
};

export const instant = false;

function requestedPagePath(path?: string[]) {
  return path?.length ? `/${path.join("/")}` : "/";
}

async function getPublicWebsiteMetadata(path: string): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL?.trim();
  if (!baseUrl) return {};

  const requestHeaders = await headers();
  const host = (
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    ""
  ).split(":")[0].toLowerCase();
  if (!host) return {};

  try {
    const apiUrl = new URL(baseUrl);
    apiUrl.pathname = `${apiUrl.pathname.replace(/\/+$/, "")}/public-websites`;
    apiUrl.searchParams.set("host", host);
    apiUrl.searchParams.set("path", path);

    const response = await fetch(apiUrl, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`The public website API returned ${response.status}.`);
    }

    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object") return {};

    const data = payload as Record<string, unknown>;
    const website =
      data.website && typeof data.website === "object"
        ? data.website as Record<string, unknown>
        : null;
    const page =
      data.page && typeof data.page === "object"
        ? data.page as Record<string, unknown>
        : null;
    const blog =
      data.blog && typeof data.blog === "object"
        ? data.blog as Record<string, unknown>
        : null;
    const blogPost =
      blog?.post && typeof blog.post === "object"
        ? blog.post as Record<string, unknown>
        : null;
    if (!website) return {};

    const blogValue = (camelCase: string, snakeCase: string) => {
      const value = blogPost?.[camelCase] ?? blogPost?.[snakeCase];
      return typeof value === "string" ? value.trim() : "";
    };
    const title =
      (typeof page?.seo_title === "string" && page.seo_title.trim()) ||
      blogValue("seoTitle", "seo_title") ||
      (typeof page?.title === "string" && page.title.trim()) ||
      (typeof blogPost?.title === "string" && blogPost.title.trim()) ||
      (blog?.mode === "listing" && typeof website.name === "string"
        ? `Blog | ${website.name.trim()}`
        : "") ||
      (typeof website.name === "string" && website.name.trim());
    const description =
      (typeof page?.meta_description === "string" && page.meta_description.trim()) ||
      blogValue("metaDescription", "meta_description") ||
      (typeof blogPost?.excerpt === "string" && blogPost.excerpt.trim()) ||
      (typeof website.description === "string" && website.description.trim()) ||
      "";
    const pageValue = (camelCase: string, snakeCase: string) => {
      const value = page?.[camelCase] ?? page?.[snakeCase];
      return typeof value === "string" ? value.trim() : "";
    };
    const socialTitle = pageValue("openGraphTitle", "open_graph_title") || title || "";
    const socialDescription =
      pageValue("openGraphDescription", "open_graph_description") || description;
    const featuredImage = pageValue("featuredImage", "featured_image") ||
      blogValue("featuredImage", "featured_image");
    const socialImage = pageValue("openGraphImage", "open_graph_image") || featuredImage;
    const twitterTitle = pageValue("twitterTitle", "twitter_title") || socialTitle;
    const twitterDescription =
      pageValue("twitterDescription", "twitter_description") || socialDescription;
    const twitterImage =
      pageValue("twitterImage", "twitter_image") || socialImage || featuredImage;
    const canonicalValue = pageValue("canonicalUrl", "canonical_url");
    const absoluteUrl = (value: string) => {
      if (!value) return undefined;
      try {
        const url = new URL(value, `https://${host}`);
        return url.protocol === "https:" || url.protocol === "http:"
          ? url.href
          : undefined;
      } catch {
        return undefined;
      }
    };
    const canonical = absoluteUrl(canonicalValue) ?? absoluteUrl(path);
    const ogImage = absoluteUrl(socialImage);
    const cardImage = absoluteUrl(twitterImage);
    const indexable = page?.indexable !== false && !(blog?.mode === "post" && !blogPost);

    return {
      ...(title ? { title: { absolute: title } } : {}),
      description,
      ...(canonical ? { alternates: { canonical } } : {}),
      ...(page || blog ? { robots: { index: indexable, follow: true } } : {}),
      openGraph: {
        type: blogPost ? "article" : "website",
        ...(socialTitle ? { title: socialTitle } : {}),
        ...(socialDescription ? { description: socialDescription } : {}),
        ...(canonical ? { url: canonical } : {}),
        ...(ogImage ? { images: [ogImage] } : {}),
      },
      twitter: {
        card: cardImage ? "summary_large_image" : "summary",
        ...(twitterTitle ? { title: twitterTitle } : {}),
        ...(twitterDescription ? { description: twitterDescription } : {}),
        ...(cardImage ? { images: [cardImage] } : {}),
      },
    };
  } catch (error) {
    console.error("Could not resolve public website SEO metadata.", error);
    return {};
  }
}

export async function generateMetadata({
  params,
}: WebsitePreviewProps): Promise<Metadata> {
  const { path } = await params;
  return getPublicWebsiteMetadata(requestedPagePath(path));
}

export default async function WebsitePreviewPage({
  params,
}: WebsitePreviewProps) {
  const { path } = await params;
  const publicPath = requestedPagePath(path);
  return <PublicWebsiteEntry key={publicPath} requestedPath={publicPath} />;
}
