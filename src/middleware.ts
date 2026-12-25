import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import migratedSlugs from "./lib/product-migration.json";

// Resolve old links before streaming starts, without querying AdvantShop.
const slugs: Record<string, string> = migratedSlugs;
function migratedSlug(path: string) {
  const slug = path.match(/^\/products\/([^/]+)$/)?.[1];
  if (!slug) return;
  const id = slug === "195-029002" ? "12898" : slug.match(/-(\d+)$/)?.[1];
  if (id && slugs[id] !== slug) return slugs[id];
}

export function middleware(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";

  const target = migratedSlug(request.nextUrl.pathname);
  if (target) {
    const url = request.nextUrl.clone();
    url.pathname = "/products/" + target;
    return NextResponse.redirect(url, 301);
  }

  if (host.startsWith("www.")) {
    const apex = host.replace(/^www\./, "").split(":")[0];
    const url = new URL(request.url);
    url.hostname = apex;
    url.protocol = "https:";
    url.port = "";
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/((?!_next/static|_next/image|favicon.ico|images/|yandex_).*)",
};
