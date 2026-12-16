"use client";

import { ProductHoverPhoto } from "@/components/catalog/ProductHoverPhoto";
import Link from "next/link";
import { useFavorites } from "@/context/FavoritesContext";
import { formatPrice, type RedesignProduct } from "./data";

export function ProductCard({ product, image, photo, price, slug }: {
  product: RedesignProduct;
  image?: string;
  photo?: string;
  price?: number;
  slug?: string;
}) {
  const { isFavorite, toggleItem } = useFavorites();
  const productSlug = slug ?? product.slug;
  const fav = isFavorite(productSlug);

  if (!slug && product.sku === "192-046035") {
    return (
      <article className="product-card">
        <div className="card-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="product-image from-catalog" src={product.image} alt={product.name} loading="lazy" />
        </div>
        <div className="card-details">
          <span className="card-name product-preview-title">{product.name}</span>
          <span className="text-sm">Сейчас недоступно</span>
        </div>
      </article>
    );
  }

  return (
    <article data-product-preview className="product-card">
      <div className="card-media">
        <Link href={`/products/${productSlug}`} aria-label={`Открыть ${product.name}`}>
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
          <ProductHoverPhoto key={productSlug} slug={productSlug} photo={photo} />
        </Link>
        <button
          type="button"
          className={`card-heart ${fav ? "active" : ""}`}
          aria-label="В избранное"
          aria-pressed={fav}
          onClick={() => toggleItem(productSlug)}
        >
          {fav ? "♥" : "♡"}
        </button>
      </div>
      <div className="card-details">
        <Link className="card-name product-preview-title" title={product.name} href={`/products/${productSlug}`}>
          {product.name}
        </Link>
        <strong className="font-search font-bold">{formatPrice(price ?? product.price)}</strong>
      </div>
    </article>
  );
}
