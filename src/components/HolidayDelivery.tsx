"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { holidayDelivery, HOLIDAY_END, HOLIDAY_MESSAGE } from "@/lib/checkout";

let offset = 0;
const listeners = new Set<() => void>();
const now = () => Date.now() + offset;
const snapshot = () => holidayDelivery(now());
let timer: number | undefined;

function refresh() {
  window.clearTimeout(timer);
  const remaining = HOLIDAY_END - now();
  if (remaining > 0) timer = window.setTimeout(refresh, Math.min(remaining, 86400000));
  listeners.forEach(listener => listener());
}

export function syncDeliveryClock(serverTime: number) {
  offset = serverTime - Date.now();
  refresh();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    refresh();
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    fetch("/api/orders", { cache: "no-store" })
      .then(response => response.json())
      .then(({ now }) => { if (listeners.size && Number.isFinite(now)) syncDeliveryClock(now); })
      .catch(() => { /* Local clock fallback. The server checks the quote at checkout. */ });
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    }
  };
}

export function useHolidayDelivery(initial = false) {
  return useSyncExternalStore(subscribe, snapshot, () => initial);
}

export function DeliveryNotice({ children }: { children?: ReactNode }) {
  const active = useHolidayDelivery();
  if (!active) return children ?? null;
  return <span className="block rounded-lg bg-[#e6ecdc] px-4 py-3 text-sm leading-5 text-[#283722]">
    <strong className="block">Доставка в подарок</strong>{HOLIDAY_MESSAGE}
  </span>;
}

export function GiftStrip() {
  const active = useHolidayDelivery();
  const [shipping, setShipping] = useState(true);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setShipping(value => !value), 4000);
    return () => window.clearInterval(id);
  }, [active]);
  const showShipping = active && shipping;
  return (
    <Link href={showShipping ? "/shipping" : "/cart"}
      className="relative col-start-2 grid h-9 place-items-center text-center text-[10px]/3 font-semibold sm:text-[13px]">
      <span aria-hidden={showShipping} className={`col-start-1 row-start-1 motion-safe:transition-opacity motion-safe:duration-500 ${showShipping ? "opacity-0" : ""}`}>ВАШ ПОДАРОК УЖЕ В КОРЗИНЕ</span>
      {active && <span aria-hidden={!shipping} className={`col-start-1 row-start-1 motion-safe:transition-opacity motion-safe:duration-500 ${shipping ? "" : "opacity-0"}`}>БЕСПЛАТНАЯ ДОСТАВКА ОТ ЛЮБОЙ СУММЫ ДО 10 ЯНВАРЯ</span>}
    </Link>
  );
}
