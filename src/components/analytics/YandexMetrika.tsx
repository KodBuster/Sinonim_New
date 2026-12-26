import Script from "next/script";
import {
  METRIKA_ID,
  METRIKA_IDS,
  METRIKA_READY_EVENT,
  WEBVISOR_ID,
} from "@/lib/analytics/metrika";

// Yandex supports session replay on only one counter per document.
const initCalls = [WEBVISOR_ID, METRIKA_ID].map((id) => {
  const options = {
    defer: true,
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: id === WEBVISOR_ID,
    ecommerce: "dataLayer",
  };
  return `ym(${id}, 'init', ${JSON.stringify(options)});`;
}).join("\n");

export function YandexMetrika() {
  return (
    <>
      <Script
        id="data-layer"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{
          __html: "window.dataLayer = window.dataLayer || [];",
        }}
      />
      <Script
        id="yandex-metrika"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
(function(m,e,t,r,i,k,a){
    m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
    m[i].l=1*new Date();
    for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
    k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
})(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=${WEBVISOR_ID}', 'ym');

${initCalls}

window.dispatchEvent(new Event('${METRIKA_READY_EVENT}'));
          `.trim(),
        }}
      />
      <noscript>
        <div>
          {METRIKA_IDS.map((id) => (
            <img
              key={id}
              src={`https://mc.yandex.ru/watch/${id}`}
              style={{ position: "absolute", left: "-9999px" }}
              alt=""
            />
          ))}
        </div>
      </noscript>
    </>
  );
}
