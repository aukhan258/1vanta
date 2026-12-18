import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const hostname = (
    request.headers.get("host")?.split(":")[0] ?? request.nextUrl.hostname
  ).toLowerCase();
  const pathname = request.nextUrl.pathname;

  if (/\.[^/]+$/.test(pathname)) return NextResponse.next();

  if (hostname.endsWith(".localhost")) {
    const url = request.nextUrl.clone();
    url.pathname = `/website-preview${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|favicon.ico).*)"],
};
