export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.PAID_GOALS_WORKER === "1") {
    const { flushPaid } = await import("./lib/analytics/paid");
    const { getYooKassaPayment } = await import("./lib/yookassa/client");
    const tick = () => void flushPaid(getYooKassaPayment).catch(() => {
      console.error("[metrika] paid conversion delivery deferred");
    });
    setInterval(tick, 5 * 60_000).unref();
    tick();
  }
}
