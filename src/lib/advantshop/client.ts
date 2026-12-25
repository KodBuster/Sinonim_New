import {
  getAdvantShopBaseUrl,
  getAdvantShopClientApiKey,
  getAdvantShopServerApiKey,
  getCategoryUrlMap,
  CATALOG_REVALIDATE_SECONDS,
} from "./config";
import type { AdvantShopCategoriesResponse } from "./types";

type FetchOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  searchParams?: Record<string, string | number | boolean | undefined>;
  revalidate?: number | false;
};

type AdvantShopApiEnvelope = {
  status?: string;
  errors?: string | string[];
  customer?: { id?: string };
};

let cachedClientUserId: string | null = null;
let clientUserIdPromise: Promise<string> | null = null;

const DEFAULT_ADVANTSHOP_FETCH_TIMEOUT_MS = 22_000;

function getAdvantShopFetchTimeoutMs(): number {
  const raw = process.env.ADVANTSHOP_FETCH_TIMEOUT_MS?.trim();
  if (!raw) return DEFAULT_ADVANTSHOP_FETCH_TIMEOUT_MS;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0
    ? parsed
    : DEFAULT_ADVANTSHOP_FETCH_TIMEOUT_MS;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = getAdvantShopFetchTimeoutMs()
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(
        "AdvantShop API не ответил вовремя. Попробуйте обновить страницу."
      );
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function isConnectTimeoutError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const message = error.message.toLowerCase();
  if (
    message.includes("connect timeout") ||
    message.includes("connecttimeout")
  ) {
    return true;
  }
  const cause = error.cause;
  if (cause && typeof cause === "object" && "code" in cause) {
    return String(cause.code) === "UND_ERR_CONNECT_TIMEOUT";
  }
  return false;
}

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  attempts = 3
): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fetchWithTimeout(url, options);
    } catch (error) {
      lastError = error;
      // Host unreachable — retries only waste time before catalog fallback.
      if (isConnectTimeoutError(error)) {
        throw error;
      }
      const retryable = isRetryableFetchError(error);
      if (!retryable || attempt === attempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }

  throw lastError;
}

function isRetryableFetchError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  const message = error.message.toLowerCase();
  if (
    message.includes("fetch failed") ||
    message.includes("не ответил вовремя") ||
    message.includes("econnreset") ||
    message.includes("econnrefused") ||
    message.includes("etimedout") ||
    message.includes("socket hang up")
  ) {
    return true;
  }

  const cause = error.cause;
  if (cause && typeof cause === "object" && "code" in cause) {
    const code = String(cause.code);
    return code === "ECONNRESET" || code === "ECONNREFUSED" || code === "ETIMEDOUT";
  }

  return false;
}

function buildAdvantShopUrl(base: string, path: string): URL {
  const normalizedPath = path.replace(/^\//, "");
  return new URL(`${base.replace(/\/$/, "")}/${normalizedPath}`);
}

function formatAdvantShopError(errors: string | string[] | undefined): string {
  if (Array.isArray(errors)) return errors.join(", ");
  return errors ?? "Unknown error";
}

function readResponseHeader(
  response: Response,
  name: string
): string | null {
  return response.headers.get(name) ?? response.headers.get(name.toLowerCase());
}

async function parseAdvantShopResponse<T>(
  response: Response
): Promise<T> {
  const text = await response.text();

  if (!response.ok) {
    if (response.status === 404 && text.includes("404 - File or directory not found")) {
      throw new Error(
        "AdvantShop API 404: проверьте ADVANTSHOP_BASE_URL. Для технического домена нужен путь магазина (https://s4.advantme.ru/437293-svmk), для своего домена — https://synonym-925.ru"
      );
    }
    throw new Error(`AdvantShop API ${response.status}: ${text.slice(0, 300)}`);
  }

  let payload: T & AdvantShopApiEnvelope;
  try {
    payload = JSON.parse(text) as T & AdvantShopApiEnvelope;
  } catch {
    throw new Error(
      `AdvantShop API returned invalid JSON: ${text.slice(0, 200)}`
    );
  }

  if (payload.status === "error") {
    const message = formatAdvantShopError(payload.errors);
    if (message === "Check apikey") {
      throw new Error(
        "Неверный Client API ключ. Сгенерируйте ключ на вкладке «API с авторизацией» в AdvantShop (Настройки → API) и укажите его в ADVANTSHOP_CLIENT_API_KEY."
      );
    }
    throw new Error(`AdvantShop API error: ${message}`);
  }

  return payload;
}

function orderApiUrl(path: string) {
  const catalog = getAdvantShopBaseUrl();
  const override = process.env.ADVANTSHOP_ORDERS_BASE_URL?.trim();
  const base = override || (new URL(catalog).hostname === "shop.synonym-jewelry.ru"
    ? "https://profi.alfaseller.ru/437286-kfbw"
    : catalog);
  const url = buildAdvantShopUrl(base, path);
  if (url.protocol === "http:") url.protocol = "https:";
  if (url.protocol !== "https:") throw new Error("AdvantShop orders require HTTPS");
  return url;
}

export async function checkOrderApi() {
  try {
    const url = orderApiUrl("/api/categories");
    url.searchParams.set("parentCategoryId", "0");
    url.searchParams.set("extended", "true");
    const key = getAdvantShopServerApiKey();
    url.searchParams.set("apikey", key);
    const response = await fetchWithTimeout(url.toString(), {
      headers: { Accept: "application/json", "X-API-KEY": key },
      redirect: "manual",
      next: { revalidate: 120 },
    }, 6000);
    if (!response.ok) return `http_${response.status}`;
    const data = await response.json() as AdvantShopCategoriesResponse & AdvantShopApiEnvelope;
    if (data.status === "error") return "api_error";
    const expected = new Set(Object.values(getCategoryUrlMap()));
    return data.categories?.some(category => expected.has(category.url)) ? "ok" : "catalog_unconfirmed";
  } catch (error) {
    return error instanceof SyntaxError ? "invalid_response" : "unreachable";
  }
}

async function advantshopRequest<T>(
  path: string,
  apiKey: string,
  options: FetchOptions = {},
  extraHeaders?: Record<string, string>
): Promise<T> {
  const creatingOrder = path === "/api/order/add";
  const url = creatingOrder ? orderApiUrl(path) : buildAdvantShopUrl(getAdvantShopBaseUrl(), path);
  url.searchParams.set("apikey", apiKey);

  if (options.searchParams) {
    for (const [key, value] of Object.entries(options.searchParams)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  // A lost response to order creation must not trigger another POST.
  const send = creatingOrder ? fetchWithTimeout : fetchWithRetry;
  const response = await send(url.toString(), {
    redirect: creatingOrder ? "error" : "follow",
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-API-KEY": apiKey,
      ...extraHeaders,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    next:
      options.revalidate === false
        ? { revalidate: 0 }
        : { revalidate: options.revalidate ?? CATALOG_REVALIDATE_SECONDS },
  });

  return parseAdvantShopResponse<T>(response);
}

async function fetchClientUserId(): Promise<string> {
  const apiKey = getAdvantShopClientApiKey();
  const url = buildAdvantShopUrl(getAdvantShopBaseUrl(), "api/init");
  url.searchParams.set("apikey", apiKey);

  const response = await fetchWithRetry(url.toString(), {
    headers: {
      Accept: "application/json",
      "X-API-KEY": apiKey,
    },
    cache: "no-store",
  });

  const userId =
    readResponseHeader(response, "X-API-USER-ID") ??
    readResponseHeader(response, "x-api-user-id");

  if (userId) {
    return userId;
  }

  const payload = await parseAdvantShopResponse<{ customer?: { id?: string } }>(
    response
  );
  const customerId = payload.customer?.id;

  if (customerId) {
    return customerId;
  }

  throw new Error(
    "AdvantShop не вернул X-API-USER-ID. Проверьте Client API ключ (вкладка «API с авторизацией»)."
  );
}

/** Used by unstable_cache — bypasses in-memory session cache. */
export async function fetchClientUserIdUncached(): Promise<string> {
  return fetchClientUserId();
}

async function ensureClientUserId(): Promise<string> {
  if (cachedClientUserId) return cachedClientUserId;

  if (!clientUserIdPromise) {
    clientUserIdPromise = import("./session")
      .then(({ getCachedClientUserId }) => getCachedClientUserId())
      .then((userId) => {
        cachedClientUserId = userId;
        return userId;
      })
      .finally(() => {
        clientUserIdPromise = null;
      });
  }

  return clientUserIdPromise;
}

/** Server API — categories, orders */
export async function advantshopFetch<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  return advantshopRequest<T>(path, getAdvantShopServerApiKey(), options);
}

/** Client API — catalog, products (requires X-API-USER-ID session) */
export async function advantshopClientFetch<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const userId = await ensureClientUserId();
  return advantshopRequest<T>(path, getAdvantShopClientApiKey(), options, {
    "X-API-USER-ID": userId,
  });
}
