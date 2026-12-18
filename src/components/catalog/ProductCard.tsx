import { ProductHoverPhoto } from "@/components/catalog/ProductHoverPhoto";
import { ProductImage } from "@/components/catalog/ProductImage";
import Link from "next/link";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { ScrollReveal } from "@/components/ScrollReveal";
import { formatPrice, type Product } from "@/lib/products";
import { getProductDisplayImage, secondGalleryPhoto } from "@/lib/product-display-images";

type ProductCardProps = {
  product: Product;
  portrait?: boolean;
  revealImageOnScroll?: boolean;
  revealDelayMs?: number;
  badgeLabel?: string;
  rating?: number;
};

export function ProductCard({
  product,
  portrait = false,
  revealImageOnScroll = false,
  revealDelayMs = 0,
  badgeLabel,
  rating,
}: ProductCardProps) {
  const displayBadge = badgeLabel ?? product.badge;
  const imageBlock = (
    <div className={`relative overflow-hidden bg-brand-surface ${portrait ? "aspect-[4/5]" : "aspect-square"}`}>
      <Link href={`/products/${product.slug}`} className="absolute inset-0">
        <ProductImage
          src={getProductDisplayImage(product.artNo, product.slug, product.image)}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
        <ProductHoverPhoto key={product.slug} slug={product.slug} photo={secondGalleryPhoto(product.images)} />
      </Link>
      {displayBadge && (
        <span
          className={`absolute top-3 left-3 px-2.5 py-1 text-white text-[10px] tracking-widest uppercase ${
            displayBadge === "Новинка" ? "bg-[#7f8e47]" : "bg-brand-terracotta"
          }`}
        >
          {displayBadge}
        </span>
      )}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
        <FavoriteButton slug={product.slug} />
      </div>
    </div>
  );

  return (
    <article data-product-preview className="group bg-brand-surface rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {revealImageOnScroll ? (
        <ScrollReveal delayMs={revealDelayMs}>{imageBlock}</ScrollReveal>
      ) : (
        imageBlock
      )}
      <Link
        href={`/products/${product.slug}`}
        className="block p-4"
      >
        {rating !== undefined && (
          <span
            role="img"
            aria-label={rating ? `Рейтинг: ${rating.toLocaleString("ru-RU", { maximumFractionDigits: 1 })} из 5` : "Пока нет оценок"}
            className="relative mb-2 flex w-fit text-[#aaa]"
          >
            {[0, 1, 2, 3, 4].map(index => (
              <svg key={index} aria-hidden="true" className="size-3.5 md:size-4" viewBox="0 0 20 20">
                <path fill="currentColor" d="M10 0l2.4 7H20l-6.1 4.5 2.3 7.3L10 14.4l-6.2 4.4 2.3-7.3L0 7h7.6Z" />
                <path fill="#171717" style={{ clipPath: `inset(0 ${100 - Math.min(1, Math.max(0, rating - index)) * 100}% 0 0)` }}
                  d="M10 0l2.4 7H20l-6.1 4.5 2.3 7.3L10 14.4l-6.2 4.4 2.3-7.3L0 7h7.6Z" />
              </svg>
            ))}
          </span>
        )}
        <h3 title={product.name} className="product-preview-title text-sm md:text-base text-brand-text group-hover:text-brand-terracotta transition-colors">
          {product.name}
        </h3>
        <p className="mt-1.5 font-search text-lg font-bold text-brand-olive-dark">
          {formatPrice(product.price)}
        </p>
      </Link>
    </article>
  );
}
