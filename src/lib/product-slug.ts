import type { Product } from "@/lib/products";

const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "e",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "h",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

function transliterate(value: string): string {
  return value
    .toLowerCase()
    .split("")
    .map((char) => CYRILLIC_TO_LATIN[char] ?? char)
    .join("");
}

function slugify(value: string): string {
  return transliterate(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function buildSeoProductSlug(name: string, productId: string): string {
  const base = slugify(name.split(/ из серебра/i)[0]) || "product";
  return base.slice(0, 119 - productId.length).replace(/-+$/, "") + "-" + productId;
}

export function findProductBySlug(
  products: Product[],
  slug: string,
): Product | undefined {
  const normalized = slug.trim();
  if (!normalized) return undefined;

  const exactSlugMatches = products.filter((item) => item.slug === normalized);
  if (exactSlugMatches.length === 1) return exactSlugMatches[0];
  if (exactSlugMatches.length > 1) {
    const byIdSuffix = exactSlugMatches.find((item) =>
      normalized.endsWith(`-${item.id}`),
    );
    return byIdSuffix ?? exactSlugMatches[0];
  }

  const legacyMatches = products.filter((item) => item.urlPath === normalized);
  if (legacyMatches.length === 1) return legacyMatches[0];
  if (legacyMatches.length > 1) {
    const legacyIdMatch = legacyMatches.find((item) => {
      const suffix = item.urlPath?.match(/-(\d+)$/);
      return suffix?.[1] === item.id;
    });
    return legacyIdMatch ?? legacyMatches[0];
  }

  // Старые SEO-slug после смены названия в AdvantShop:
  // …-serebro-925-{productId} → ищем по id в конце URL.
  const idSuffix = normalized.match(/-(\d+)$/);
  if (idSuffix) {
    const productId = idSuffix[1];
    const byId = products.filter((item) => item.id === productId);
    if (byId.length === 1) return byId[0];
  }

  return undefined;
}

/** Любой URL, отличный от канонического slug, нужно редиректить. */
export function isLegacyProductSlug(
  slug: string,
  product: { slug: string; urlPath?: string },
): boolean {
  return slug.trim() !== product.slug;
}
