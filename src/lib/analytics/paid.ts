import { createHash, randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { YooKassaPayment } from "../yookassa/types";

const dir = path.join(process.env.ORDER_DATA_DIR || path.join(process.cwd(), "data"), "paid-goals");
const day = 86400;
const now = () => Math.floor(Date.now() / 1000);
const key = (order: string) => createHash("sha256").update(order).digest("hex");
const file = (id: string, suffix: string) => path.join(dir, id + "." + suffix);

type Entry = {
  order: string;
  client: string;
  total: number;
  created: number;
  payment?: string;
  receiptMethod?: "office" | "cdek_cod";
};

async function read<T>(name: string): Promise<T | undefined> {
  try {
    return JSON.parse(await fs.readFile(name, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

// Publish complete files only. A second webhook cannot overwrite the first payment time.
async function once(name: string, value: unknown) {
  const temp = name + "." + randomUUID() + ".tmp";
  await fs.writeFile(temp, JSON.stringify(value), { mode: 0o600 });
  try {
    await fs.link(temp, name);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  } finally {
    await fs.unlink(temp);
  }
}

export async function rememberOrder(order: string, total: number, client: string, payment?: string,
  receiptMethod?: Entry["receiptMethod"]) {
  if (!/^\d{1,24}$/.test(client) || !order || !Number.isFinite(total) || total <= 0) return;
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  await once(file(key(order), "order"), { order, total, client, payment, receiptMethod, created: now() });
}

export async function confirmPaid(order: string, total: number, payment?: string, paidAt = now(),
  receiptMethod?: Entry["receiptMethod"]) {
  const id = key(order);
  const row = await read<Entry>(file(id, "order"));
  if (!row || (row.receiptMethod && row.receiptMethod !== receiptMethod) || row.payment !== payment || row.total !== total ||
      !Number.isSafeInteger(paidAt) || paidAt < row.created - 60 || paidAt > now() + 60) return false;
  await once(file(id, "paid"), paidAt);
  return true;
}

// Only pass the response from the authenticated YooKassa API, never the webhook body.
export async function verifiedPayment(p: YooKassaPayment) {
  const order = p.metadata?.order_id;
  if (!order || !p.id || p.status !== "succeeded" || p.paid !== true ||
      p.amount.currency !== "RUB" || p.test === true) return false;
  return confirmPaid(order, Number(p.amount.value), p.id,
    p.captured_at ? Math.floor(Date.parse(p.captured_at) / 1000) : now());
}

let busy = false;

// One persistent store and one worker per Amvera instance. Retry the same event timestamp.
export async function flushPaid(getPayment: (id: string) => Promise<YooKassaPayment>) {
  if (busy) return;
  busy = true;
  try {
    const token = process.env.METRIKA_OAUTH_TOKEN?.trim();
    const names = await fs.readdir(dir).catch((e: NodeJS.ErrnoException) => {
      if (e.code === "ENOENT") return [] as string[];
      throw e;
    });
    const pending: { id: string; csv: string }[] = [];
    for (const name of names.filter(n => n.endsWith(".order"))) {
      const id = name.slice(0, -6);
      const row = await read<Entry>(file(id, "order"));
      if (!row) continue;
      const age = now() - row.created;
      if (age > 30 * day) {
        for (const suffix of ["order", "paid", "sent", "cancelled"]) {
          await fs.rm(file(id, suffix), { force: true });
        }
        continue;
      }
      if (names.includes(id + ".sent") || names.includes(id + ".cancelled")) continue;
      let paidAt = await read<number>(file(id, "paid"));
      if (!paidAt && row.payment && age < 2 * day) {
        try {
          const payment = await getPayment(row.payment);
          if (payment.id !== row.payment || payment.metadata?.order_id !== row.order) continue;
          if (payment.status === "canceled") await once(file(id, "cancelled"), true);
          if (await verifiedPayment(payment)) paidAt = await read<number>(file(id, "paid"));
        } catch { console.warn("[metrika] payment verification deferred"); }
      }
      if (paidAt) pending.push({ id, csv: [row.client, "order_paid", paidAt, row.total.toFixed(2), "RUB"].join(",") });
    }
    if (!pending.length) return;
    if (!token) {
      console.warn("[metrika] confirmed payments queued, METRIKA_OAUTH_TOKEN missing");
      return;
    }
    const body = new FormData();
    const csv = ["ClientId,Target,DateTime,Price,Currency", ...pending.map(p => p.csv)].join("\n");
    body.append("file", new Blob([csv], { type: "text/csv" }), "paid.csv");
    const response = await fetch("https://api-metrika.yandex.net/management/v1/counter/111384290/offline_conversions/upload", {
      method: "POST", headers: { Authorization: "OAuth " + token }, body,
      signal: AbortSignal.timeout(15000), redirect: "error",
    });
    if (!response.ok) throw new Error("Metrika HTTP " + response.status);
    const { uploading } = await response.json();
    if (!uploading?.id || uploading.status === "FAILED") throw new Error("Metrika upload not accepted");
    for (const { id } of pending) await once(file(id, "sent"), uploading.id);
    console.info("[metrika] upload", uploading.id, "submitted", pending.length);
  } finally {
    busy = false;
  }
}
