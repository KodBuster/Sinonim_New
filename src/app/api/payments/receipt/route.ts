import { timingSafeEqual } from "node:crypto";
import { confirmPaid } from "@/lib/analytics/paid";

export async function POST(request: Request) {
  const token = process.env.RECEIPT_WEBHOOK_SECRET;
  if (!token || token.length < 32) return new Response(null, { status: 503 });
  const expected = Buffer.from("Bearer " + token);
  const actual = Buffer.from(request.headers.get("authorization") || "");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return new Response(null, { status: 401 });
  }
  const data = await request.json().catch(() => null);
  if (!["office", "cdek_cod"].includes(data?.method) || data?.status !== "paid" || typeof data.orderId !== "string" || !data.orderId ||
      data.currency !== "RUB" || !Number.isFinite(data.amount) || !Number.isSafeInteger(data.paidAt)) {
    return new Response(null, { status: 400 });
  }
  const accepted = await confirmPaid(data.orderId, data.amount, undefined, data.paidAt, data.method);
  return Response.json({ accepted }, { status: accepted ? 200 : 409 });
}
