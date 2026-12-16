"use client";

import { useEffect, useRef, useState } from "react";
import { modelPreviewStyle, secondGalleryPhoto } from "@/lib/product-display-images";

type Props = { slug: string; photo?: string };

export function ProductHoverPhoto({ slug, photo }: Props) {
  const layer = useRef<HTMLSpanElement>(null);
  const [src, setSrc] = useState<string>();
  const [loaded, setLoaded] = useState<string>();

  useEffect(() => {
    const card = layer.current?.closest<HTMLElement>("[data-product-preview]");
    if (!card) return;
    let timer: number | undefined;
    let requested = false;
    const controller = new AbortController();

    function enter(event: PointerEvent) {
      if (event.pointerType !== "mouse" || requested) return;
      if (photo) {
        setSrc(photo);
        requested = true;
        return;
      }
      // Some catalog summaries only contain the cover. Skip fleeting hovers.
      timer = window.setTimeout(async () => {
        requested = true;
        try {
          const response = await fetch(`/api/products/${encodeURIComponent(slug)}`, {
            signal: controller.signal,
          });
          if (!response.ok) return;
          const { product } = await response.json();
          setSrc(secondGalleryPhoto(product?.images));
        } catch {
          // Keep the cover if the gallery is unavailable.
        }
      }, 180);
    }

    const leave = () => window.clearTimeout(timer);
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", leave);
    return () => {
      leave();
      controller.abort();
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", leave);
    };
  }, [slug, photo]);

  return (
    <span ref={layer} aria-hidden="true" className="product-hover-photo" data-ready={!!src && loaded === src}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} alt="" style={modelPreviewStyle(slug)} onLoad={() => setLoaded(src)} />
      )}
    </span>
  );
}
