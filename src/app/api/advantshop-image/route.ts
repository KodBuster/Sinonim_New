import { NextResponse } from "next/server";
import { isAllowedAdvantShopImageUrl } from "@/lib/advantshop/images";
import { smallerWebp } from "@/lib/advantshop/lossless";

type Photo = { bytes: Buffer; type: string; expires: number };
const photos = new Map<string, Photo>();
const pending = new Map<string, Promise<Photo | undefined>>();
const capacity = 48 * 1024 * 1024;
let used = 0;

async function optimized(src: string, headers: HeadersInit) {
  const hit = photos.get(src);
  if (hit && hit.expires > Date.now()) return hit;
  if (hit) {
    used -= hit.bytes.length;
    photos.delete(src);
  }
  const active = pending.get(src);
  if (active) return active;
  const task = loadPhoto(src, headers, true).then(photo => {
    if (photo && photo.bytes.length < capacity) {
      while (used + photo.bytes.length > capacity) {
        const oldest = photos.entries().next().value;
        if (!oldest) break;
        used -= oldest[1].bytes.length;
        photos.delete(oldest[0]);
      }
      photos.set(src, photo);
      used += photo.bytes.length;
    }
    return photo;
  }).finally(() => pending.delete(src));
  pending.set(src, task);
  return task;
}

function getMiddleImage(src: string): string | undefined {
  const url = new URL(src);
  const path = url.pathname.replace(
    /^(\/pictures\/product\/)big\/([^/]+)_big(\.[^/.]+)$/i,
    "$1middle/$2_middle$3",
  );
  if (path === url.pathname) return;
  url.pathname = path;
  return url.toString();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const src = searchParams.get("src");

  if (!src || !isAllowedAdvantShopImageUrl(src)) {
    return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
  }

  const headers: HeadersInit = {
    Accept: "image/*",
  };

  const storeCookie = process.env.ADVANTSHOP_STORE_COOKIE?.trim();
  if (storeCookie) {
    headers.Cookie = storeCookie;
  }

  const webp = searchParams.get("format") === "lossless";
  const photo = await (webp ? optimized(src, headers) : loadPhoto(src, headers, false));
  if (!photo) return NextResponse.json({ error: "Не удалось загрузить изображение" }, { status: 502 });
  return new NextResponse(new Uint8Array(photo.bytes), {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": `public, max-age=${Math.max(0, Math.floor((photo.expires - Date.now()) / 1000))}`,
    },
  });
}

async function loadPhoto(src: string, headers: HeadersInit, webp: boolean): Promise<Photo | undefined> {
  const middle = getMiddleImage(src);
  for (const candidate of middle ? [src, middle] : [src]) {
    try {
      const response = await fetch(candidate, {
        headers,
        next: { revalidate: 86400 },
      });
      const contentType = response.headers.get("content-type") ?? "";
      if (!response.ok || !contentType.startsWith("image/")) {
        await response.body?.cancel();
        continue;
      }
      const buffer = await response.arrayBuffer();
      if (buffer.byteLength < 128) continue;

      const original = Buffer.from(buffer);
      const smaller = webp && contentType.startsWith("image/png")
        ? await smallerWebp(original) : undefined;
      return {
        bytes: smaller ?? original,
        type: smaller ? "image/webp" : contentType,
        expires: Date.now() + (candidate === src ? (webp ? 86400000 : 2592000000) : 300000),
      };
    } catch {
      // Try the same photo at a smaller size if the original cannot be fetched.
    }
  }
}
