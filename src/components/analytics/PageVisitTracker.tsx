"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { trackPageView, trackPageVisit } from "@/lib/analytics/metrika";

type PageGoal = {
  goal: string;
  match: (pathname: string) => boolean;
};

/** Соответствие URL → идентификатор JS-цели в Яндекс Метрике */
const PAGE_GOALS: PageGoal[] = [
  { goal: "page_rings", match: (p) => p === "/shop/rings" },
  { goal: "page_earrings", match: (p) => p === "/shop/earrings" },
  { goal: "page_pendants", match: (p) => p === "/shop/pendants" },
  { goal: "page_bracelets", match: (p) => p === "/shop/bracelets" },
  { goal: "page_gifts", match: (p) => p === "/shop/gifts" },
  { goal: "page_about", match: (p) => p === "/about" },
  {
    goal: "page_blog",
    match: (p) => p === "/blog" || p.startsWith("/blog/"),
  },
  { goal: "page_showroom", match: (p) => p === "/showroom" },
  { goal: "page_shipping", match: (p) => p === "/shipping" },
  {
    goal: "page_guide",
    match: (p) => p === "/guide" || p.startsWith("/guide/"),
  },
];

export function PageVisitTracker() {
  const pathname = usePathname();
  const previous = useRef<{ pathname: string; url: string } | null>(null);

  useEffect(() => {
    if (!pathname || previous.current?.pathname === pathname) return;

    // With defer enabled we own the first view as well as App Router navigation.
    // Keep attribution tags without forwarding order tokens or personal fields.
    const url = new URL(window.location.href);
    url.hash = "";
    for (const key of Array.from(url.searchParams.keys())) {
      if (!/^(utm_.+|yclid|ysclid|gclid|_openstat|from)$/i.test(key)) {
        url.searchParams.delete(key);
      }
    }
    const referer = previous.current?.url ?? document.referrer;
    previous.current = { pathname, url: url.href };
    trackPageView(url.href, referer);

    const entry = PAGE_GOALS.find((item) => item.match(pathname));
    if (entry) trackPageVisit(entry.goal);
  }, [pathname]);

  return null;
}
