import { DeliveryNotice } from "@/components/HolidayDelivery";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { buildPageMetadata } from "@/lib/metadata";
import groups from "./questions.json";

export const metadata = buildPageMetadata({
  title: "FAQ — Частые вопросы — Синоним",
  description: "Ответы на вопросы о серебре 925 пробы, выращенных алмазах, выборе украшений и уходе за ними.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-5 py-12 text-brand-text md:px-10 md:py-20">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-brand-terracotta-logo">FAQ</p>
          <h1 className="font-search mt-3 text-4xl md:text-6xl">Частые вопросы</h1>
          <div className="mt-5"><DeliveryNotice /></div>
          <nav aria-label="Темы вопросов" className="mt-7 flex flex-wrap justify-center gap-2">
            {groups.map(({ title }, index) => (
              <a key={title} href={`#topic-${index}`} className="rounded-full border border-brand-sand px-4 py-2 text-sm transition-colors hover:border-brand-terracotta hover:text-brand-terracotta-logo">
                {title}
              </a>
            ))}
          </nav>
        </div>
        {groups.map(({ title, items }, index) => (
          <section key={title} id={`topic-${index}`} className="mt-14 scroll-mt-[calc(var(--site-header-height,103px)+24px)]">
            <h2 className="font-search mb-5 text-3xl text-brand-olive-dark md:text-4xl">{title}</h2>
            <div className="divide-y divide-brand-sand border-y border-brand-sand">
              {items.map(({ question, answer }) => (
                <details key={question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-base font-medium transition-colors hover:text-brand-terracotta-logo md:text-lg [&::-webkit-details-marker]:hidden">
                    {question}
                    <span aria-hidden="true" className="relative size-5 shrink-0 text-brand-terracotta">
                      <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
                      <span className="absolute inset-y-0 left-1/2 w-px bg-current group-open:hidden" />
                    </span>
                  </summary>
                  <div className="max-w-3xl space-y-3 pb-6 text-[15px] leading-7 text-neutral-700">
                    {answer.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
