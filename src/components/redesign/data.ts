import { getProductDisplayName } from "@/lib/product-display-names";

export type RedesignProduct = {
  id: string;
  category: "rings" | "earrings" | "necklaces" | "bracelets";
  name: string;
  price: number;
  sku: string;
  slug: string;
  image: string;
};

export const ASSET = "/redesign";

export const NAV = [
  { label: "НОВАЯ КОЛЛЕКЦИЯ", href: "/collections/fw-2026" },
  { label: "КОЛЬЦА", href: "/shop/rings" },
  { label: "СЕРЬГИ", href: "/shop/earrings" },
  { label: "КОЛЬЕ", href: "/shop/pendants" },
  { label: "БРАСЛЕТЫ", href: "/shop/bracelets" },
  { label: "ПОДАРКИ", href: "/shop/gifts" },
  { label: "О БРЕНДЕ", href: "/about" },
  { label: "БЛОГ", href: "/blog" },
] as const;

export const COLLECTIONS = [
  {
    id: "rings",
    name: "Кольца",
    slogan: "Маленькое «да» себе",
    href: "/shop/rings",
    photo: "/redesign/categories/rings-7173.webp",
  },
  {
    id: "earrings",
    name: "Серьги",
    slogan: "Лови свой свет",
    href: "/shop/earrings",
    photo: "/redesign/categories/earrings-7127.webp",
  },
  {
    id: "necklaces",
    name: "Колье",
    slogan: "Ближе к сердцу",
    href: "/shop/pendants",
    photo: "/redesign/categories/necklaces-7174.webp",
  },
  {
    id: "bracelets",
    name: "Браслеты",
    slogan: "Блеск в каждом жесте",
    href: "/shop/bracelets",
    photo: "/redesign/categories/bracelets-8916.webp",
  },
] as const;

export const PRODUCTS: RedesignProduct[] = [
  {
    id: "191-013025",
    category: "rings",
    name: getProductDisplayName("191-013025", "Кольцо"),
    price: 15900,
    sku: "191-013025",
    slug: "koltso-iz-serebra-925-s-ogranennym-sinteticheskim-almazom-0-05-g-0-25-karat-serebro-925-10043",
    image: "/redesign/products/191-013025.webp",
  },
  {
    id: "191-019039",
    category: "rings",
    name: getProductDisplayName("191-019039", "Кольцо"),
    price: 18900,
    sku: "191-019039",
    slug: "koltso-iz-serebra-925-s-ogranennymi-sinteticheskimi-almazami-0-091-g-s-dorozhkoy-0-46-karat-serebro-925-10018",
    image: "/redesign/products/191-019039.webp",
  },
  {
    id: "192-046035",
    category: "earrings",
    name: getProductDisplayName("192-046035", "Серьги"),
    price: 16900,
    sku: "192-046035",
    slug: "sergi-pusety-iz-serebra-925-s-ogranennymi-sinteticheskimi-almazami-0-07-g-0-35-karat-serebro-925-11553",
    image: "/redesign/products/192-046035.webp",
  },
  {
    id: "192-041090",
    category: "earrings",
    name: getProductDisplayName("192-041090", "Серьги"),
    price: 33900,
    sku: "192-041090",
    slug: "sergi-pusety-iz-serebra-925-s-ogranennymi-sinteticheskimi-almazami-0-18-g-0-9-karat-serebro-925-10037",
    image: "/redesign/products/192-041090.webp",
  },
  {
    id: "195-037100",
    category: "necklaces",
    name: getProductDisplayName("195-037100", "Колье"),
    price: 59900,
    sku: "195-037100",
    slug: "kole-iz-serebra-925-s-ogranennym-sinteticheskim-almazom-0-2-g-1-karat-serebro-925-10077",
    image: "/redesign/products/195-037100.webp",
  },
  {
    id: "195-020025",
    category: "necklaces",
    name: getProductDisplayName("195-020025", "Колье"),
    price: 16900,
    sku: "195-020025",
    slug: "kole-iz-serebra-925-s-ogranennym-sinteticheskim-almazom-0-05-g-0-25-karat-serebro-925-10044",
    image: "/redesign/products/195-020025.webp",
  },
  {
    id: "JYG40646L",
    category: "bracelets",
    name: getProductDisplayName("JYG40646L", "Браслет"),
    price: 37900,
    sku: "JYG40646L",
    slug: "braslet-s-brilliantom-0-2-karat-serebro-925-12874",
    image: "/redesign/products/JYG40646L.webp",
  },
  {
    id: "191-006010",
    category: "rings",
    name: getProductDisplayName("191-006010", "Кольцо"),
    price: 7500,
    sku: "191-006010",
    slug: "koltso-iz-serebra-925-s-ogranennymi-sinteticheskimi-almazami-0-025-g-s-dorozhkoy-0-13-karat-serebro-925-10032",
    image: "/redesign/products/191-006010.webp",
  },
  {
    id: "191-049100",
    category: "rings",
    name: getProductDisplayName("191-049100", "Кольцо"),
    price: 39500,
    sku: "191-049100",
    slug: "koltso-iz-serebra-925-s-ogranennym-sinteticheskim-almazom-0-2-g-1-karat-serebro-925-11546",
    image: "/redesign/products/191-049100.webp",
  },
  {
    id: "191-041045",
    category: "rings",
    name: getProductDisplayName("191-041045", "Кольцо"),
    price: 18900,
    sku: "191-041045",
    slug: "koltso-iz-serebra-925-s-ogranennymi-sinteticheskimi-almazami-0-09-g-s-bokovymi-kamnyami-0-45-karat-serebro-925-10031",
    image: "/redesign/products/191-041045.webp",
  },
  {
    id: "e01",
    category: "earrings",
    name: getProductDisplayName("JYE60210L", "Серьги"),
    price: 59500,
    sku: "JYE60210L",
    slug: "sergi-s-brilliantom-0-2-karat-serebro-925-12895",
    image: "/images/JYE60210L_1.png",
  },
  {
    id: "n01",
    category: "necklaces",
    name: getProductDisplayName("JYN60328L-47", "Колье"),
    price: 33900,
    sku: "JYN60328L-47",
    slug: "kole-0-2-karat-serebro-925-12890",
    image: `${ASSET}/products/JYN60328L.webp`,
  },
  {
    id: "b01",
    category: "bracelets",
    name: getProductDisplayName("JYB50576L-5", "Браслет"),
    price: 39950,
    sku: "JYB50576L-5",
    slug: "braslet-s-brilliantom-0-2-karat-serebro-925-12894",
    image: `${ASSET}/products/JYB50576L.webp`,
  },
];

export const FEATURED_ORDER = ["191-013025", "191-019039", "192-046035", "192-041090", "195-037100", "195-020025", "JYG40646L"] as const;
export const BESTSELLER_ORDER = ["191-041045", "e01", "n01", "191-006010", "b01", "191-049100"] as const;

export const HERO_SLIDES = [
  {
    desktop: `${ASSET}/hero/desktop/hero-01-v03.webp`,
    mobile: `${ASSET}/hero/mobile/hero-01-v03.webp`,
    eyebrow: "МАЛЕНЬКОЕ «ДА» СЕБЕ",
    title: "Хочу. Просто потому, что красиво.",
    description: "То самое колье, которое хочется надеть сразу — и улыбнуться своему отражению.",
    href: "/shop/pendants",
    cta: "Найти своё колье",
  },
  {
    desktop: `${ASSET}/hero/desktop/hero-02-v04.webp`,
    mobile: `${ASSET}/hero/mobile/hero-02-v04.webp`,
    eyebrow: "ПОДАРОК СЕБЕ",
    title: "Увидеть. Влюбиться. Надеть.",
    description: "Серьги, в которых хочется ловить каждый взгляд и улыбаться своему отражению. Осталось выбрать свои.",
    href: "/shop/earrings",
    cta: "Выбрать свои серьги",
  },
  {
    desktop: `${ASSET}/hero/desktop/hero-03-v03.webp`,
    mobile: `${ASSET}/hero/mobile/hero-03-v03.webp`,
    eyebrow: "КОЛЬЦА",
    title: "Ещё один взгляд на руку.",
    description: "Поправить воротник, поймать огни города в гранях кольца и улыбнуться. Моё.",
    href: "/shop/rings",
    cta: "Выбрать своё кольцо",
  },
] as const;

export const PROMOS = [
  {
    id: "sets",
    title: "Украшения в комплекте",
    sub: "Собирай и наслаждайся",
    href: "/shop?complect=1",
    desktop: `${ASSET}/promos/desktop/promo-sets-v02.webp`,
    mobile: `${ASSET}/promos/mobile/promo-sets-v02.webp`,
  },
  {
    id: "looks",
    title: "Сочетания и образы",
    sub: "Пробуй, фантазируй",
    href: "/shop",
    desktop: `${ASSET}/promos/desktop/promo-looks-v02.webp`,
    mobile: `${ASSET}/promos/mobile/promo-looks-v02.webp`,
  },
  {
    id: "gifts",
    title: "Подарки",
    sub: "Знаки внимания себе и друзьям",
    href: "/shop",
    desktop: `${ASSET}/promos/desktop/promo-gifts-v02.webp`,
    mobile: `${ASSET}/promos/mobile/promo-gifts-v02.webp`,
  },
] as const;

export const JOURNAL = [
  {
    tag: "БРЕНД",
    title: "История СИНОНИМ",
    href: "/about",
    image: `${ASSET}/blog/blog-brand-v02.webp`,
  },
  {
    tag: "ПОЛЕЗНО",
    title: "Как выбрать размер",
    href: "/how-size-ring",
    image: `${ASSET}/blog/blog-sizes-v02.webp`,
  },
  {
    tag: "СТИЛЬ",
    title: "Искусство сочетаний",
    href: "/blog/kak-vybrat-ukrashenie-sem-pravil",
    image: "/images/Тёплый_портрет_с_подвеской_и_вазой.png",
  },
  {
    tag: "ГИД",
    title: "Бережный уход",
    href: "/blog/uhod-za-ukrasheniyami",
    image: `${ASSET}/blog/blog-care-v02.webp`,
  },
] as const;

export const FEATURED_TABS = [
  { id: "all", label: "Все изделия" },
  { id: "rings", label: "Кольца" },
  { id: "earrings", label: "Серьги" },
  { id: "necklaces", label: "Колье" },
  { id: "bracelets", label: "Браслеты" },
] as const;

export function formatPrice(n: number) {
  return `${new Intl.NumberFormat("ru-RU").format(n)} ₽`;
}

export function getProduct(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

export function productsByIds(ids: readonly string[]) {
  return ids.map((id) => getProduct(id)).filter(Boolean) as RedesignProduct[];
}
