import { isCartGift, type CartItem } from "@/lib/cart";
import type { Order } from "@/lib/checkout";
import type { CategorySlug } from "@/lib/products";

/** Основной счётчик Метрики */
export const METRIKA_ID = 110000084;
/** Все счётчики: события и цели уходят в каждый */
export const METRIKA_IDS = [METRIKA_ID, 111384290] as const;
export const METRIKA_READY_EVENT = "sinonim:metrika-ready";

const BRAND = "Синоним";
const TRACKED_PURCHASES_KEY = "sinonim-metrika-purchases";
const TRACKED_ORDERS_KEY = "sinonim-metrika-orders";
const METRIKA_WAIT_MS = 15_000;

type EcommerceProduct = {
  id: string;
  name: string;
  price: number;
  brand?: string;
  category?: string;
  quantity?: number;
  variant?: string;
};

type YandexMetrikaFn = (
  counterId: number,
  method: string,
  ...args: unknown[]
) => void;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    ym?: YandexMetrikaFn;
  }
}

const pendingCalls: Array<() => void> = [];
let metrikaReadyWatcherStarted = false;

function isMetrikaAvailable() {
  return typeof window !== "undefined" && typeof window.ym === "function";
}

function flushPendingCalls() {
  if (!isMetrikaAvailable()) return;

  while (pendingCalls.length) {
    pendingCalls.shift()?.();
  }
}

function startMetrikaReadyWatcher() {
  if (typeof window === "undefined" || metrikaReadyWatcherStarted) return;
  metrikaReadyWatcherStarted = true;

  const tryFlush = () => {
    flushPendingCalls();
    return pendingCalls.length === 0;
  };

  if (isMetrikaAvailable()) {
    tryFlush();
  }

  window.addEventListener(METRIKA_READY_EVENT, tryFlush);

  const startedAt = Date.now();
  const intervalId = window.setInterval(() => {
    if (isMetrikaAvailable()) {
      tryFlush();
    }

    if (pendingCalls.length === 0 || Date.now() - startedAt >= METRIKA_WAIT_MS) {
      window.clearInterval(intervalId);
    }
  }, 100);
}

/** Called from YandexMetrika after counter init. */
export function notifyMetrikaReady() {
  if (typeof window === "undefined") return;
  flushPendingCalls();
  window.dispatchEvent(new Event(METRIKA_READY_EVENT));
}

function runWhenMetrikaReady(callback: () => void) {
  if (typeof window === "undefined") return;

  if (isMetrikaAvailable()) {
    callback();
    return;
  }

  pendingCalls.push(callback);
  startMetrikaReadyWatcher();
}

function callMetrika(method: string, ...args: unknown[]) {
  runWhenMetrikaReady(() => {
    for (const counterId of METRIKA_IDS) {
      window.ym?.(counterId, method, ...args);
    }
  });
}

export function readClientId(): Promise<string | undefined> {
  return new Promise(resolve => {
    const timer = setTimeout(() => resolve(undefined), 300);
    try {
      window.ym?.(111384290, "getClientID", (id: string) => {
        clearTimeout(timer);
        resolve(/^\d{1,24}$/.test(id) ? String(id) : undefined);
      });
    } catch { resolve(undefined); }
  });
}

function pushDataLayer(payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

function reachGoal(goal: string, params?: Record<string, unknown>) {
  if (params) {
    callMetrika("reachGoal", goal, params);
    return;
  }

  callMetrika("reachGoal", goal);
}

function toMetrikaProduct(product: EcommerceProduct) {
  return {
    id: product.id,
    name: product.name,
    price: product.price,
    brand: product.brand ?? BRAND,
    category: product.category,
    quantity: product.quantity ?? 1,
    variant: product.variant,
  };
}

function pushEcommerce(
  action: "detail" | "add" | "remove" | "purchase",
  products: EcommerceProduct[],
  actionField?: Record<string, unknown>
) {
  runWhenMetrikaReady(() => {
    const ecommerce: Record<string, unknown> = { currencyCode: "RUB" };

    if (action === "purchase") {
      ecommerce.purchase = {
        actionField: actionField ?? {},
        products: products.map(toMetrikaProduct),
      };
    } else {
      ecommerce[action] = { products: products.map(toMetrikaProduct) };
    }

    pushDataLayer({ ecommerce: null });
    pushDataLayer({ ecommerce });
  });
}

function mapCartItemToEcommerce(
  item: CartItem,
  category?: CategorySlug
): EcommerceProduct {
  const variant = [item.artNo, item.size != null ? `размер ${item.size}` : null]
    .filter(Boolean)
    .join(", ");

  return {
    id: item.baseArtNo ?? item.artNo ?? item.productSlug,
    name: item.name,
    price: item.price,
    category: category ?? item.category,
    quantity: item.quantity,
    variant: variant || undefined,
  };
}

function mapOrderItems(order: Order): EcommerceProduct[] {
  return order.items.filter(item => !isCartGift(item)).map((item) => mapCartItemToEcommerce(item));
}

function readTrackedIds(storageKey: string): Set<string> {
  if (typeof window === "undefined") return new Set();

  try {
    const raw = sessionStorage.getItem(storageKey);
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function markTrackedId(storageKey: string, id: string) {
  if (typeof window === "undefined") return;

  const tracked = readTrackedIds(storageKey);
  tracked.add(id);
  try { sessionStorage.setItem(storageKey, JSON.stringify([...tracked])); } catch { /* private browsing */ }
}

function trackOnce(
  storageKey: string,
  id: string,
  callback: () => void
) {
  const tracked = readTrackedIds(storageKey);
  if (tracked.has(id)) return;

  callback();
  markTrackedId(storageKey, id);
}

export function trackViewItem(input: {
  id: string;
  name: string;
  price: number;
  category: CategorySlug;
  variant?: string;
}) {
  pushEcommerce("detail", [
    {
      id: input.id,
      name: input.name,
      price: input.price,
      category: input.category,
      variant: input.variant,
    },
  ]);
  reachGoal("view_item", { product_id: input.id });
  const key = "sinonim-viewed-products";
  const seen = readTrackedIds(key);
  if (seen.size < 3 && !seen.has(input.id)) {
    markTrackedId(key, input.id);
    if (seen.size === 2) reachGoal("view_3_products");
  }
}

export function trackCartChange(item: CartItem, delta: number) {
  if (!delta || isCartGift(item)) return;
  const product = mapCartItemToEcommerce({ ...item, quantity: Math.abs(delta) });
  pushEcommerce(delta > 0 ? "add" : "remove", [product]);
  reachGoal(delta > 0 ? "add_to_cart" : "remove_from_cart", {
    product_id: product.id, quantity: product.quantity,
  });
}

export function trackProductAction(
  goal: "select_size" | "add_to_wishlist" | "share_product" | "copy_product_link" | "gallery_engaged",
  slug: string,
  size?: string,
) {
  reachGoal(goal, { product_slug: slug, ...(size ? { size } : {}) });
}

export function trackBeginCheckout(items: CartItem[]) {
  if (items.some(item => !isCartGift(item) && item.quantity > 0)) reachGoal("begin_checkout");
}

export function trackOrderSubmit(order: Order) {
  trackOnce(TRACKED_ORDERS_KEY, order.id, () => {
    reachGoal("order_submit", {
      order_id: order.advantshopOrderNumber ?? order.id,
      order_total: order.total,
      delivery_method: order.customer.deliveryMethod === "pickup" ? "pickup" : "cdek",
      payment_method: order.customer.paymentMethod === "yookassa" ? "online" :
        order.customer.deliveryMethod === "pickup" ? "office" : "cdek_cod",
    });
  });
}

export function trackPurchase(order: Order) {
  if (order.paymentStatus !== "succeeded" || !order.paymentId || !mapOrderItems(order).length) return;
  trackOnce(TRACKED_PURCHASES_KEY, order.id, () => {
    pushEcommerce("purchase", mapOrderItems(order), {
      id: order.advantshopOrderNumber ?? order.id,
      revenue: order.total,
    });
    reachGoal("purchase", {
      order_id: order.advantshopOrderNumber ?? order.id,
      order_price: order.total,
      currency: "RUB",
    });
    void notifyMaxPurchase(order);
  });
}

/** Уведомление админам в MAX при заказе или онлайн-оплате (best-effort). */
export function notifyMaxPurchase(order: Order) {
  if (typeof window === "undefined") return;

  void fetch("/api/notify/max-purchase", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ order }),
    keepalive: true,
  }).catch(() => {
    /* не блокируем UX при сбое мессенджера */
  });
}

export function trackContactTelegram() {
  reachContactLead("telegram");
}

export function trackContactMax() {
  reachContactLead("max");
}

export function trackContactWhatsapp() {
  reachContactLead("whatsapp");
}

export function trackContactPhone() {
  reachContactLead("phone");
}

/**
 * Составная цель для Директа: любой контакт через мессенджер или звонок.
 * В Метрике создайте JS-цель с идентификатором `contact_lead`.
 * Параллельно уходит детальная цель contact_*.
 */
function reachContactLead(channel: "phone" | "whatsapp" | "telegram" | "max") {
  reachGoal(`contact_${channel}`);
  reachGoal("contact_lead", { channel });
}

export function trackShowroomMapClick() {
  reachGoal("showroom_map_click");
}

/**
 * Клик по баннеру в hero (сейчас — переход на /about).
 * В кабинете Метрики создайте JS-цель с идентификатором `hero_banner_click`.
 */
export function trackHeroBannerClick() {
  reachGoal("hero_banner_click");
}

/**
 * Цели «посетил страницу» для Директа / Метрики.
 * В кабинете Метрики создайте JS-цели с этими идентификаторами:
 * page_rings, page_earrings, page_pendants, page_bracelets, page_gifts,
 * page_about, page_blog, page_showroom, page_shipping, page_guide.
 */
export function trackPageVisit(goal: string) {
  reachGoal(goal);
}
