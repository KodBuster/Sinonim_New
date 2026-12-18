"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import styles from "./ProductStories.module.css";

const stories = [
  {
    title: "Водостойкость",
    text: "Изготовлено из серебра 925 пробы с использованием усиленного покрытия из родия. Этот гипоаллергенный и устойчивый к воздействию пота металл содержит самовосстанавливающийся слой, который предотвращает потускнение изделий. Украшения, в которых можно принимать душ, плавать, потеть и спать.",
  },
  {
    title: "Наша упаковка",
    text: "К каждому украшению мы предлагаем в подарок фирменную упаковку (коробочки разного формата, многоразовые мешочки и пакетики с логотипом бренда), так что ваши украшения будут заботливо упакованы, и Вам не надо будет думать, где и как их хранить.",
  },
  {
    title: "Паспорт ювелирного изделия",
    text: "Документ, подтверждающий подлинность и качество наших изделий. Выдаем в дополнение к имеющемуся клейму Федеральной Пробирной Палаты и бирке (ярлыку) на изделии для Вашей уверенности в исключительном качестве приобретенных украшений.",
  },
];

function WaterFilm() {
  const ref = useRef<HTMLVideoElement>(null);
  const manuallyPaused = useRef(false);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        video.pause();
      } else if (!manuallyPaused.current) {
        void video.play().catch(() => {});
      }
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <video ref={ref} src="/videos/water-light.mp4" poster="/videos/water-light.jpg"
        muted loop playsInline preload="none" aria-label="Блики на воде"
        onPlay={() => setPaused(false)} onPause={() => setPaused(true)} />
      <button type="button" className={styles.play} aria-label={paused ? "Воспроизвести видео" : "Приостановить видео"}
        onClick={() => {
          const video = ref.current;
          if (!video) return;
          manuallyPaused.current = !video.paused;
          if (video.paused) void video.play().catch(() => {});
          else video.pause();
        }}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          <path d={paused ? "M6 3v18l15-9z" : "M5 4h5v16H5zm9 0h5v16h-5z"} />
        </svg>
      </button>
    </>
  );
}

export function ProductStories() {
  const [index, setIndex] = useState(0);
  const gallery = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!gallery.current) return;
    let initial = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (initial) {
        setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        initial = false;
      }
      setVisible(entry.intersectionRatio >= 0.25);
    }, { threshold: 0.25 });
    observer.observe(gallery.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || paused) return;
    const timer = window.setTimeout(() => setIndex(i => (i + 1) % stories.length), 8000);
    return () => window.clearTimeout(timer);
  }, [index, visible, paused]);
  const start = useRef<{ x: number; y: number } | null>(null);
  const step = (delta: number) => setIndex(i => (i + delta + stories.length) % stories.length);
  const story = stories[index];

  return (
    <section ref={gallery} className={styles.gallery} aria-label="Об украшениях Синоним" aria-roledescription="Карусель"
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      onTouchStart={({ touches }) => {
        start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
      }}
      onTouchCancel={() => { start.current = null; }}
      onTouchEnd={({ changedTouches }) => {
        const from = start.current;
        start.current = null;
        if (!from) return;
        const dx = changedTouches[0].clientX - from.x;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(changedTouches[0].clientY - from.y)) {
          step(dx < 0 ? 1 : -1);
        }
      }}>
      <div className={styles.media} key={story.title}>
        {index === 0 ? <WaterFilm /> : (
          <Image fill src={index === 1 ? "/images/olive-gift-packaging.webp" : "/images/jewelry-passport.webp"}
            className={index === 2 ? styles.passport : undefined}
            alt={index === 1 ? "Фирменная упаковка Синоним" : "Паспорт ювелирного изделия в фирменном конверте Синоним"}
            sizes="(max-width: 767px) 100vw, 50vw" />
        )}
      </div>
      <div className={styles.panel}>
        <div className={styles.copy} aria-live={paused ? "polite" : "off"} aria-atomic="true">
          {stories.map((item, i) => (
            <div key={item.title} aria-hidden={index !== i}>
              <h2>{item.title}</h2>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
        <div className={styles.controls}>
          <button type="button" aria-label="Предыдущий слайд" onClick={() => step(-1)}>
            <svg width="28" height="18" viewBox="0 0 28 18" fill="none" stroke="currentColor" aria-hidden="true"><path d="M27 9H2m7-7L2 9l7 7" /></svg>
          </button>
          {stories.map(({ title }, i) => (
            <button key={title} type="button" aria-label={title} aria-current={i === index ? "true" : undefined}
              className={styles.dot} onClick={() => setIndex(i)} />
          ))}
          <button type="button" aria-label="Следующий слайд" onClick={() => step(1)}>
            <svg width="28" height="18" viewBox="0 0 28 18" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 9h25m-7-7 7 7-7 7" /></svg>
          </button>
          <button type="button" className="ml-auto" onClick={() => setPaused(value => !value)}
            aria-label={paused ? "Включить автопрокрутку" : "Остановить автопрокрутку"}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d={paused ? "M6 3v18l15-9z" : "M5 4h5v16H5zm9 0h5v16h-5z"} />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
