// Node 24. No network or real orders.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
const root = await mkdtemp(join(tmpdir(), "paid-test-"));
process.env.ORDER_DATA_DIR = root;
delete process.env.METRIKA_OAUTH_TOKEN;
const { rememberOrder, confirmPaid, verifiedPayment, flushPaid } =
  await import("../src/lib/analytics/paid.ts");
const payment = { id: "test-payment", metadata: { order_id: "A" }, paid: true,
  status: "succeeded", amount: { value: "10900.00", currency: "RUB" } };
let uploads = 0;
const fetchPayment = async () => payment;
try {
  await rememberOrder("A", 10900, "12345", payment.id);
  await rememberOrder("B", 3500, "23456", undefined, "cdek_cod");
  for (const patch of [{ test: true }, { status: "waiting_for_capture" }, { paid: false },
    { status: "canceled" }, { id: "other" }, { metadata: { order_id: "B" } },
    { amount: { value: "10900", currency: "USD" } }, { amount: { value: "1", currency: "RUB" } }]) {
    assert.equal(await verifiedPayment({ ...payment, ...patch }), false);
  }
  assert.equal(await confirmPaid("A", 10900), false);
  assert.equal(await confirmPaid("B", 3499), false);
  assert.equal(await confirmPaid("B", 3500, undefined, undefined, "office"), false);
  assert.equal(await confirmPaid("B", 3500, undefined, undefined, "cdek_cod"), true);
  globalThis.fetch = async (url, options) => {
    assert.match(url, /111384290\/offline_conversions\/upload$/);
    assert.equal(options.headers.Authorization, "OAuth test");
    const csv = await options.body.get("file").text();
    assert.equal(csv.split("\n").length, 3);
    assert.match(csv, /12345,order_paid,\d+,10900.00,RUB/);
    assert.match(csv, /23456,order_paid,\d+,3500.00,RUB/);
    return ++uploads === 1 ? new Response(null, { status: 503 }) :
      Response.json({ uploading: { id: 123, status: "PREPARED" } });
  };
  await flushPaid(fetchPayment);
  assert.equal(uploads, 0);
  process.env.METRIKA_OAUTH_TOKEN = "test";
  await assert.rejects(flushPaid(fetchPayment), /503/);
  await Promise.all([verifiedPayment(payment), verifiedPayment(payment), flushPaid(fetchPayment)]);
  await flushPaid(fetchPayment);
  assert.equal(uploads, 2);
  console.log("PASS: verified payment, receipt, no return, retry, concurrency, deduplication");
} finally {
  await rm(root, { recursive: true, force: true });
}
