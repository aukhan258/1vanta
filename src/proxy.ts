import { NextResponse, type NextRequest } from "next/server";

async function redirectLocalWebsitePreview(
  request: NextRequest,
  hostname: string,
): Promise<NextResponse> {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL?.trim();
  if (!configuredBaseUrl) {
    return NextResponse.json(
      { message: "The Laravel API URL is not configured." },
      { status: 500 },
    );
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(configuredBaseUrl);
  } catch {
    return NextResponse.json(
      { message: "The Laravel API URL is invalid." },
      { status: 500 },
    );
  }

  if (baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:") {
    return NextResponse.json(
      { message: "The Laravel API URL must use HTTP or HTTPS." },
      { status: 500 },
    );
  }

  const configuredPath = baseUrl.pathname.replace(/\/+$/, "");
  const apiPath = configuredPath.endsWith("/api")
    ? configuredPath
    : `${configuredPath}/api`;
  const applicationPath = apiPath.slice(0, -"/api".length);
  const resolveUrl = new URL(`${apiPath}/public-websites`, baseUrl.origin);
  resolveUrl.searchParams.set("host", hostname);

  let response: Response;
  try {
    response = await fetch(resolveUrl, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The request failed.";
    console.error("Could not resolve the local website preview.", error);
    return NextResponse.json(
      { message: `Could not reach the Laravel API: ${message}` },
      { status: 502 },
    );
  }

  if (!response.ok) {
    return NextResponse.json(
      { message: `The Laravel API returned ${response.status} while resolving the website.` },
      { status: 502 },
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return NextResponse.json(
      { message: "The Laravel API returned an invalid website response." },
      { status: 502 },
    );
  }

  const website =
    payload && typeof payload === "object" && "website" in payload
      ? payload.website
      : null;
  const websiteId =
    website && typeof website === "object" && "id" in website
      ? website.id
      : null;
  const id =
    typeof websiteId === "number" && Number.isSafeInteger(websiteId) && websiteId > 0
      ? String(websiteId)
      : typeof websiteId === "string" && /^\d+$/.test(websiteId)
        ? websiteId
        : null;

  if (!id) {
    return NextResponse.json(
      { message: "No Laravel website is registered for this local host." },
      { status: 404 },
    );
  }

  const previewPath = `${applicationPath}/preview/${id}${request.nextUrl.pathname}`;
  const previewUrl = new URL(previewPath, baseUrl.origin);
  previewUrl.search = request.nextUrl.search;

  return NextResponse.redirect(previewUrl);
}

export async function proxy(request: NextRequest) {
  const hostname = (
    request.headers.get("host")?.split(":")[0] ?? request.nextUrl.hostname
  ).toLowerCase();
  const pathname = request.nextUrl.pathname;

  if (/\.[^/]+$/.test(pathname)) return NextResponse.next();

  if (hostname.endsWith(".localhost")) {
    return redirectLocalWebsitePreview(request, hostname);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|favicon.ico).*)"],
};
