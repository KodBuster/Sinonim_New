import { resolveProductDisplaySku } from "./product-display-names";

// The pendant sits 58% down the tall portrait for «Письмо счастья».
export function modelPreviewStyle(slug: string) {
  return slug.endsWith("-12869")
    ? { objectFit: "cover" as const, objectPosition: "50% 70%" }
    : undefined;
}

export function getProductDisplayImage(artNo: string | undefined, slug: string, fallback: string): string {
  const sku = resolveProductDisplaySku(artNo);
  if (sku === "191-048025" || slug.endsWith("-11545")) return "/images/191-048025_1.png";
  if (sku === "JYE60210L" || slug.endsWith("-12895")) return "/images/JYE60210L_1.png";
  return fallback;
}

export function getProductDisplayImages(artNo: string | undefined, slug: string, images: string[]): string[] {
  const first = getProductDisplayImage(artNo, slug, images[0] ?? "");
  return first ? [first, ...images.slice(1).filter(image => image !== first)] : images;
}

export function secondGalleryPhoto(images?: string[]): string | undefined {
  return images?.find((image) => image && image !== images[0]);
}
