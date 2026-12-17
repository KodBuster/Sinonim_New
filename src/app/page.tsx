import { RedesignHome } from "@/components/redesign/RedesignHome";
import { PRODUCTS } from "@/components/redesign/data";
import { getCatalogProducts } from "@/lib/products-service";
import { findProductBySlug } from "@/lib/product-slug";
import { resolveProductImageUrl } from "@/lib/advantshop/images";
import { getProductDisplayImage, secondGalleryPhoto } from "@/lib/product-display-images";
import { homeSocialProducts } from "@/lib/home-social-products";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildHomeJsonLd } from "@/lib/home-schema";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata = buildPageMetadata({
  title: "Синоним — ограненные синтетические алмазы в серебре",
  description:
    "Ювелирные украшения из серебра 925 с ограненными синтетическими алмазами. Шоурум в Москве.",
  path: "/",
});

export const revalidate = 300;

export default async function HomePage() {
  const catalog = await getCatalogProducts();
  const productImages: Record<string, { image: string; photo?: string; price: number; slug: string }> = {};
  for (const { id, slug, sku } of PRODUCTS) {
    const product = catalog.find(item => item.artNo === sku) ?? findProductBySlug(catalog, slug);
    if (!product) continue;
    const image = getProductDisplayImage(product.artNo, product.slug, product.image);
    const photo = secondGalleryPhoto(product.images);
    productImages[id] = {
      price: product.price,
      slug: product.slug,
      image: resolveProductImageUrl(image),
      photo: photo && resolveProductImageUrl(photo),
    };
  }

  return (
    <>
      <link rel="stylesheet" href="/redesign/site.css?v=winter-gifts-1" precedence="home" />
      <JsonLd data={buildHomeJsonLd()} />
      <RedesignHome socialProducts={homeSocialProducts} productImages={productImages} />
      <Footer />
    </>
  );
}
