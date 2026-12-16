"use client";

import { ProductHoverPhoto } from "@/components/catalog/ProductHoverPhoto";
import Link from "next/link";
import { useFavorites } from "@/context/FavoritesContext";
import { formatPrice, type RedesignProduct } from "./data";

export function ProductCard({ product, image, photo }: { product: RedesignProduct; image?: string; photo?: string }) {
  const { isFavorite, toggleItem } = useFavorites();
  const fav = isFavorite(product.slug);

  return (
    <article data-product-preview className="product-card">
      <div className="card-media">
        <Link href={`/products/${product.slug}`} aria-label={`Открыть ${product.name}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="product-image from-catalog"
            src={image || product.image}
            onError={({ currentTarget }) => {
              if (currentTarget.getAttribute("src") !== product.image) currentTarget.src = product.image;
            }}
            alt={product.name}
            loading="lazy"
          />
          <ProductHoverPhoto slug={product.slug} photo={photo} />
        </Link>
        <button
          type="button"
          className={`card-heart ${fav ? "active" : ""}`}
          aria-label="В избранное"
          aria-pressed={fav}
          onClick={() => toggleItem(product.slug)}
        >
          {fav ? "♥" : "♡"}
        </button>
      </div>
      <div className="card-details">
        <Link className="card-name product-preview-title" title={product.name} href={`/products/${product.slug}`}>
          {product.name}
        </Link>
        <strong className="font-search font-bold">{formatPrice(product.price)}</strong>
      </div>
    </article>
  );
}
