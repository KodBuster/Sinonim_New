export type BlogArticle = {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
};

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "osobennosti-brilliantov-novogo-pokoleniya",
    title: "Ограненные синтетические алмазы в украшениях Синоним",
    description:
      "Как обозначаются вставки, в каких единицах указывается масса и что означает добровольная аттестация качества.",
    datePublished: "2026-08-05",
    dateModified: "2026-09-01",
  },
  {
    slug: "kak-vybrat-yuvelirnoe-ukrashenie-v-podarok",
    title: "Подарок, который не забудут: как выбрать ювелирное украшение в подарок",
    description: "Есть подарки, которые радуют в момент вручения. А есть те, которые остаются с человеком на годы — и со временем обрастают собственными воспоминаниями.",
    datePublished: "2026-09-04",
    dateModified: "2026-12-16",
  },
  {
    slug: "kak-vybrat-ukrashenie-sem-pravil",
    title: "Как выбрать украшение, которое станет «тем самым»: 7 правил идеальной покупки",
    description: "Семь правил идеальной покупки: как выбрать украшение, которое станет «тем самым» и будет носиться каждый день.",
    datePublished: "2026-09-04",
    dateModified: "2026-12-16",
  },
  {
    slug: "serebro-glavnyy-yuvelirnyy-trend",
    title:
      "Серебро снова в центре внимания: почему главный ювелирный тренд — металл с характером",
    description: "Почему серебро снова в центре внимания и как металл с характером стал главным ювелирным трендом.",
    datePublished: "2026-09-04",
    dateModified: "2026-12-16",
  },
  {
    slug: "uhod-za-ukrasheniyami",
    title: "Как ухаживать за серебряными украшениями с природными бриллиантами и ограненными синтетическими алмазами.",
    description: "Чтобы серебро оставалось светлым, а камень ярким, соблюдайте простые правила.",
    datePublished: "2026-12-16",
    dateModified: "2026-12-16",
  },
];

export function getBlogArticle(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((article) => article.slug === slug);
}
