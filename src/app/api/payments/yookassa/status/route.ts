import { notifyPaidOrder } from "@/lib/max/order-notifications";
import { verifiedPayment } from "@/lib/analytics/paid";
import { NextResponse } from "next/server";
import { getYooKassaPayment } from "@/lib/yookassa/client";
import { isYooKassaConfigured } from "@/lib/yookassa/config";

export async function GET(request: Request) {
  if (!isYooKassaConfigured()) {
    return NextResponse.json(
      { error: "Онлайн-оплата не настроена" },
      { status: 503 },
    );
  }

  const paymentId = new URL(request.url).searchParams.get("paymentId");
  if (!paymentId || !/^[a-zA-Z0-9_-]{1,80}$/.test(paymentId)) {
    return NextResponse.json(
      { error: "Не указан идентификатор платежа" },
      { status: 400 },
    );
  }

  try {
    const payment = await getYooKassaPayment(paymentId);

    if (payment.id !== paymentId) return NextResponse.json({ error: "Неверный платёж" }, { status: 502 });
    await notifyPaidOrder(payment).catch(() => console.error("[MAX] paid notification failed"));
    await verifiedPayment(payment).catch(() => console.warn("[metrika] payment confirmation deferred"));
    return NextResponse.json({
      test: payment.test === true,
      id: payment.id,
      status: payment.status,
      paid: payment.paid,
      amount: Number(payment.amount.value),
      currency: payment.amount.currency,
      orderId: payment.metadata?.order_id,
    });
  } catch (error) {
    console.error("YooKassa payment status error:", error);
    const message =
      error instanceof Error ? error.message : "Не удалось проверить оплату";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
