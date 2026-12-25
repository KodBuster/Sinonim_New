import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Order } from "@/lib/checkout";
import type { YooKassaPayment } from "@/lib/yookassa/types";
import { notifyMaxAdmins } from "./client";
import { isMaxNotifyConfigured } from "./config";
import { formatPurchaseMaxMessage } from "./purchase-notify";

const directory = path.join(process.env.ORDER_DATA_DIR || "data", "pending-max");
const sending = new Map<string, Promise<void>>();

function filename(paymentId: string) {
  return path.join(directory, createHash("sha256").update(paymentId).digest("hex"));
}

export async function notifyOrder(order: Order, warning = "") {
  const result = await notifyMaxAdmins(warning + formatPurchaseMaxMessage(order));
  console.info("[MAX] order", order.id, { sent: result.sent, errors: result.errors });
  if (!result.sent) throw new Error("MAX delivery failed");
}

export async function savePendingNotification(order: Order, paymentId: string) {
  if (!isMaxNotifyConfigured()) return;
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(filename(paymentId), JSON.stringify(order), { mode: 0o600 });
}

async function deliverPayment(payment: YooKassaPayment) {
  const file = filename(payment.id);
  if (payment.status === "canceled" || payment.test) {
    await fs.rm(file, { force: true });
    return;
  }
  if (payment.status !== "succeeded" || !payment.paid || payment.amount.currency !== "RUB") return;
  let order: Order;
  try {
    order = JSON.parse(await fs.readFile(file, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
  if (order.id !== payment.metadata?.order_id || order.total !== Number(payment.amount.value)) {
    throw new Error("Payment does not match order");
  }
  await notifyOrder({ ...order, paymentId: payment.id, paymentStatus: "succeeded" });
  await fs.unlink(file);
}

// The return page and the webhook can confirm the same payment concurrently.
export function notifyPaidOrder(payment: YooKassaPayment) {
  const existing = sending.get(payment.id);
  if (existing) return existing;
  const task = deliverPayment(payment).finally(() => sending.delete(payment.id));
  sending.set(payment.id, task);
  return task;
}
