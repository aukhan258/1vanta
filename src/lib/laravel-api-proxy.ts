import http from "node:http";
import https from "node:https";

const authTokenCookie = "vanto_auth_token";

type RouteContext = { params: Promise<{ path: string[] }> };

function readCookie(cookieHeader: string | null, name: string) {
  const cookie = cookieHeader
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  if (!cookie) return null;

  const value = cookie.slice(name.length + 1);
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function authCookie(value: string, requestUrl: string) {
  const secure = new URL(requestUrl).protocol === "https:" ? "; Secure" : "";
  return `${authTokenCookie}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax${secure}`;
}

function clearAuthCookie(requestUrl: string) {
  return `${authCookie("", requestUrl)}; Max-Age=0`;
}

export async function proxyLaravelApi(request: Request, pathSegments: string[]) {
  const baseUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL?.trim();
  if (!baseUrl) {
    return Response.json(
      { message: "The Laravel API URL is not configured." },
      { status: 500 },
    );
  }

  const apiUrl = new URL(baseUrl.replace(/\/+$/, ""));
  if (apiUrl.protocol !== "http:" && apiUrl.protocol !== "https:") {
    return Response.json(
      { message: "The Laravel API URL must use HTTP or HTTPS." },
      { status: 500 },
    );
  }

  apiUrl.pathname = `${apiUrl.pathname.replace(/\/+$/, "")}/${pathSegments.join("/")}`;
  apiUrl.search = new URL(request.url).search;

  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : Buffer.from(await request.arrayBuffer());
  const cookie = request.headers.get("cookie");
  const token = readCookie(cookie, authTokenCookie);
  const isLogout = request.method === "POST" && pathSegments.join("/") === "logout";

  try {
    const result = await new Promise<{
      status: number;
      headers: http.IncomingHttpHeaders;
      body: string;
    }>((resolve, reject) => {
      const transport = apiUrl.protocol === "https:" ? https : http;
      const upstreamRequest = transport.request(
        apiUrl,
        {
          method: request.method,
          ...(apiUrl.protocol === "https:" ? { rejectUnauthorized: false } : {}),
          headers: {
            Accept: "application/json",
            ...(body
              ? {
                  "Content-Type": request.headers.get("content-type") ?? "application/json",
                  "Content-Length": Buffer.byteLength(body),
                }
              : {}),
            ...(cookie
              ? {
                  Cookie: cookie
                    .split(";")
                    .map((part) => part.trim())
                    .filter((part) => !part.startsWith(`${authTokenCookie}=`))
                    .join("; "),
                }
              : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        },
        (upstreamResponse) => {
          const chunks: Buffer[] = [];
          upstreamResponse.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
          upstreamResponse.on("end", () => {
            resolve({
              status: upstreamResponse.statusCode ?? 502,
              headers: upstreamResponse.headers,
              body: Buffer.concat(chunks).toString("utf8"),
            });
          });
        },
      );

      upstreamRequest.on("error", reject);
      if (body) upstreamRequest.write(body);
      upstreamRequest.end();
    });

    const headers = new Headers();
    headers.set("Content-Type", String(result.headers["content-type"] ?? "application/json"));
    let responseBody = result.body;

    if (
      result.status >= 200 &&
      result.status < 300 &&
      request.method === "POST" &&
      pathSegments.join("/") === "login"
    ) {
      try {
        const payload: unknown = JSON.parse(responseBody);
        if (payload && typeof payload === "object" && "token" in payload) {
          const loginPayload = payload as Record<string, unknown>;
          if (typeof loginPayload.token === "string" && loginPayload.token.trim()) {
            headers.append("Set-Cookie", authCookie(loginPayload.token, request.url));
            const publicPayload = { ...loginPayload };
            delete publicPayload.token;
            responseBody = JSON.stringify(publicPayload);
          }
        }
      } catch {
        responseBody = result.body;
      }
    }

    const setCookies = result.headers["set-cookie"];
    for (const cookieValue of Array.isArray(setCookies)
      ? setCookies
      : setCookies
        ? [setCookies]
        : []) {
      headers.append(
        "Set-Cookie",
        cookieValue
          .replace(/;\s*Domain=[^;]+/gi, "")
          .replace(/;\s*Secure/gi, "")
          .replace(/;\s*SameSite=[^;]+/gi, "; SameSite=Lax"),
      );
    }

    if (isLogout) headers.append("Set-Cookie", clearAuthCookie(request.url));

    return new Response(responseBody, { status: result.status, headers });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to reach the Laravel API.";
    const response = Response.json(
      { message: `Unable to reach the Laravel API: ${message}` },
      { status: 502 },
    );
    if (isLogout) response.headers.append("Set-Cookie", clearAuthCookie(request.url));
    return response;
  }
}

export function proxyLaravelRoute(request: Request, context: RouteContext) {
  return context.params.then(({ path }) => proxyLaravelApi(request, path));
}
