import { NextResponse, type NextRequest } from "next/server";

const rootDomain = "fanavera.com";
const ignoredSubdomains = new Set(["www", "app", "api"]);

export function middleware(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0]?.toLowerCase();
  if (!host || !host.endsWith(`.${rootDomain}`)) {
    return NextResponse.next();
  }

  const tenantSlug = host.slice(0, -(rootDomain.length + 1));
  if (
    !tenantSlug ||
    tenantSlug.includes(".") ||
    ignoredSubdomains.has(tenantSlug) ||
    !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(tenantSlug)
  ) {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-tenant-slug", tenantSlug);
  const pathname = request.nextUrl.pathname;
  const isApiRequest = pathname === "/api" || pathname.startsWith("/api/");
  const isFrameworkAsset = pathname.startsWith("/_next/");
  const isFile = /\.[^/]+$/.test(pathname);

  if (isApiRequest || isFrameworkAsset || isFile) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const destination = request.nextUrl.clone();
  destination.pathname = `/${tenantSlug}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(destination, {
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
