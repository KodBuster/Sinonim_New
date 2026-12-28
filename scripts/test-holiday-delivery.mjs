import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { NextResponse } from "next/server.js";

// Run the real route and payload builder with no network, storage or notifications.
const modules = {};
function load(file) {
  const source = readFileSync(new URL("../src/" + file + ".ts", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function("exports", "require", outputText)(exports, key => modules[key] ?? {});
  modules["@/" + file] = exports;
  return exports;
}

const { CART_GIFT } = load("lib/cart");
load("lib/contacts");
load("lib/checkout");
const posted = [], notifications = [], payments = [];
modules["next/server"] = { NextResponse };
modules["./client"] = {
  advantshopFetch: async (path, { body }) => {
    assert.equal(path, "/api/order/add");
    posted.push(body);
    return { result: true, obj: { Number: "123" } };
  },
};
modules["./config"] = modules["@/lib/advantshop/config"] = {
  isAdvantShopConfigured: () => true, isAdvantShopOrdersEnabled: () => true,
};
modules["@/lib/order-sequence"] = { allocateNextOrderNumber: async () => 123 };
modules["@/lib/max/order-notifications"] = {
  notifyOrder: async (...args) => notifications.push(args),
  savePendingNotification: async () => {},
};
modules["@/lib/yookassa/config"] = { isYooKassaConfigured: () => true };
modules["@/lib/yookassa/client"] = {
  createYooKassaPayment: async payment => {
    payments.push(payment);
    return { id: "test", confirmation: { confirmation_url: "https://example.org" } };
  },
};
load("lib/advantshop/orders");
const { POST } = load("app/api/orders/route");
const midnight = Date.parse("2027-01-10T21:00:00Z");
const originalNow = Date.now;
async function check(time, price, fee, method = "delivery", online = false, status = 200) {
  Date.now = () => time;
  const item = { id: "ring", artNo: "R1", name: "Ring", stoneLabel: "Test", price, quantity: 1 };
  const items = price ? [item, CART_GIFT] : [CART_GIFT];
  const customer = {
    name: "Test", phone: "79000000000", city: "Москва", address: "Тест",
    deliveryMethod: method, paymentMethod: online ? "yookassa" : "on_receipt",
  };
  const before = posted.length;
  const res = await POST(new Request("http://localhost/api/orders", {
    method: "POST", body: JSON.stringify({ customer, items, personalDataConsent: true, expectedDeliveryFee: fee }),
  }));
  const data = await res.json();
  assert.equal(res.status, status, JSON.stringify(data));
  assert.equal(posted.length, before + Number(status === 200));
  if (status !== 200) return;
  assert.equal(data.total, price + fee);
  assert.equal(data.deliveryFee, fee);
  assert.equal(posted.at(-1).ShippingCost, fee);
  assert.deepEqual(posted.at(-1).OrderItems, [{ ArtNo: "R1", Name: "Ring", Price: price, Amount: 1 }]);
  if (online) assert.equal(payments.at(-1).amount, price + fee);
  else {
    assert.equal(notifications.at(-1).length, 1);
    assert.equal(notifications.at(-1)[0].total, price + fee);
  }
}
try {
  await check(midnight - 1, 1, 0);
  await check(midnight - 1, 12900, 0, "delivery", true);
  await check(midnight - 1, 0, 0, "delivery", false, 400);
  await check(midnight, 12900, 0, "delivery", false, 409);
  await check(midnight, 12900, 500);
  await check(midnight, 29999, 500, "delivery", true);
  await check(midnight, 30000, 0);
  await check(midnight, 12900, 0, "pickup");
  console.log("Holiday delivery checks passed");
} finally {
  Date.now = originalNow;
}
