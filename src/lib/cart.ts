export type CartItem = {
  id: string;
  productSlug: string;
  name: string;
  image: string;
  price: number;
  stoneWeight: number;
  stoneLabel: string;
  size: string | null;
  quantity: number;
  baseArtNo?: string;
  category?: import("./products").CategorySlug;
  artNo?: string;
};

export const CART_STORAGE_KEY = "sinonim-cart";
export const CART_GIFT: CartItem = {
  id: "gift-12897",
  productSlug: "upakovka-dlya-ukrasheniya-12897",
  artNo: "12897",
  name: "Упаковка для украшения",
  image: "/images/olive-gift-packaging.webp",
  price: 0,
  stoneWeight: 0,
  stoneLabel: "Подарочная упаковка - к каждому украшению бесплатно",
  size: null,
  quantity: 1,
};

export function isCartGift(item: CartItem): boolean {
  return item.id === CART_GIFT.id && item.artNo === CART_GIFT.artNo;
}

export function buildCartItemId(
  slug: string,
  stoneWeight: number,
  size: string | null
): string {
  return `${slug}-${stoneWeight}-${size ?? "none"}`;
}

export function getCartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function getCartCount(items: CartItem[]): number {
  return items.filter(item => !isCartGift(item)).reduce((sum, item) => sum + item.quantity, 0);
}
