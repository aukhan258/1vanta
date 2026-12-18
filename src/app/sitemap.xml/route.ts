import { proxyLaravelApi } from "@/lib/laravel-api-proxy";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const apiUrl = new URL(request.url);
  apiUrl.search = "";
  apiUrl.searchParams.set("host", url.hostname);

  return proxyLaravelApi(
    new Request(apiUrl, { method: "GET", headers: { Accept: "application/xml" } }),
    ["public-websites", "sitemap"],
  );
}
