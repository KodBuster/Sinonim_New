import { getProductDisplayName } from "@/lib/product-display-names";

export const socialProductsBySlug = [
  {
    slug: "tennisnyy-braslet-schaste-bez-kontsa-11537",
    name: getProductDisplayName("194-030210", "Теннисный браслет"),
    image: "/images/social-194-030210.jpg",
    variants: [
      { article: "194-030210-1", size: "16.5", price: 93400 },
    ],
  },
  {
    slug: "braslet-svyazany-nezhnostyu-11554",
    name: getProductDisplayName("194-032002", "Браслет"),
    image: "/images/social-194-032002.jpg",
    variants: [{ article: "194-032002-5", size: "16.0+4", price: 5900 }],
  },
  {
    slug: "kole-nezhnaya-kaplya-10044",
    name: getProductDisplayName("195-020025", "Колье"),
    image: "/images/social-195-020025.jpg",
    variants: [{ article: "195-020025-14", size: "35.0+8", price: 16900 }],
  },
  {
    slug: "koltso-uzelok-na-schaste-10032",
    name: getProductDisplayName("191-006010", "Кольцо"),
    image: "/images/social-191-006010.jpg",
    variants: [{ article: "191-006010-1", size: "16.5", price: 8900 }],
  },
  {
    slug: "sergi-pusety-vlyublennyy-duet-12895",
    name: getProductDisplayName("JYE60210L", "Серьги-пусеты"),
    image: "/images/JYE60210L_1.png",
    variants: [{ article: "JYE60210L", size: "", price: 59500 }],
  },
  {
    slug: "sergi-pervoe-priznanie-12847",
    name: getProductDisplayName("803-03075", "Серьги"),
    image: "/images/social-803-03075.jpg",
    variants: [{ article: "803-03075", size: "", price: 59900 }],
  },
];

export const homeSocialProducts = Object.fromEntries(socialProductsBySlug.flatMap((product) =>
  product.variants.map(({ article, size, price }) => [article, {
    name: product.name,
    image: product.image,
    price,
    href: `/products/${product.slug}${size ? `?${new URLSearchParams({ size })}` : ""}`,
  }]),
));
