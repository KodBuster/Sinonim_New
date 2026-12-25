import { notifyPaidOrder } from "@/lib/max/order-notifications";
import { verifiedPayment } from "@/lib/analytics/paid";
import { getYooKassaPayment } from "@/lib/yookassa/client";
import { NextResponse } from "next/server";
import type { YooKassaWebhookEvent } from "@/lib/yookassa/types";

export async function POST(request: Request) {
  let body: YooKassaWebhookEvent;

  try {
    body = (await request.json()) as YooKassaWebhookEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = body.event;
  const payment = body.object;

  if (!event || !payment?.id) {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }

  if (event === "payment.succeeded" || event === "payment.canceled") {
    if (typeof payment.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(payment.id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    try {
      const actual = await getYooKassaPayment(payment.id);
      if (actual.id !== payment.id) throw new Error("Payment mismatch");
      await verifiedPayment(actual);
      await notifyPaidOrder(actual);
    } catch {
      return NextResponse.json({ ok: false }, { status: 503 });
    }
  }

  return NextResponse.json({ ok: true });
}
