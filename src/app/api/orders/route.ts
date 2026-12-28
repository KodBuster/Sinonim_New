import { notifyOrder, savePendingNotification } from "@/lib/max/order-notifications";
import { rememberOrder } from "@/lib/analytics/paid";
import { NextResponse } from "next/server";
import { submitAdvantShopOrder } from "@/lib/advantshop/orders";
import {
  isAdvantShopConfigured,
  isAdvantShopOrdersEnabled,
} from "@/lib/advantshop/config";
import { CART_GIFT, getCartTotal, isCartGift, type CartItem } from "@/lib/cart";
import {
  getDeliveryFee,
  validateCheckoutForm,
  validatePersonalDataConsent,
  type CheckoutFormData,
  type PaymentMethod,
} from "@/lib/checkout";
import { allocateNextOrderNumber } from "@/lib/order-sequence";
import { createYooKassaPayment } from "@/lib/yookassa/client";
import { isYooKassaConfigured } from "@/lib/yookassa/config";

type CreateOrderRequest = {
  metrikaClientId?: string;
  customer: CheckoutFormData;
  items: CartItem[];
  subtotal: number;
  expectedDeliveryFee?: number;
  personalDataConsent?: boolean;
};

export function GET() {
  return NextResponse.json({ now: Date.now() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let body: CreateOrderRequest;

  try {
    body = (await request.json()) as CreateOrderRequest;
  } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  if (!body.customer || !Array.isArray(body.items) || !body.items.some(item => item && !isCartGift(item) && item.quantity > 0)) {
    return NextResponse.json({ error: "Корзина пуста" }, { status: 400 });
  }

  if (!["pickup", "delivery"].includes(body.customer.deliveryMethod) ||
      !["on_receipt", "yookassa"].includes(body.customer.paymentMethod ?? "on_receipt")) {
    return NextResponse.json({ error: "Проверьте способ получения и оплаты" }, { status: 400 });
  }

  const includesGift = body.items.some(isCartGift);
  if (includesGift) {
    body.items = [...body.items.filter((item) => !isCartGift(item)), CART_GIFT];
  }

  const consentError = validatePersonalDataConsent(Boolean(body.personalDataConsent));
  if (consentError) {
    return NextResponse.json({ error: consentError }, { status: 400 });
  }

  const customer: CheckoutFormData = {
    ...body.customer,
    name: body.customer.name?.trim() ?? "",
    city: body.customer.city?.trim() ?? "",
    address: body.customer.address?.trim() ?? "",
    apartment: body.customer.apartment?.trim() ?? "",
    comment: body.customer.comment?.trim() ?? "",
    paymentMethod: body.customer.paymentMethod ?? "on_receipt",
  };

  const validationError = validateCheckoutForm(customer);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const subtotal = getCartTotal(body.items);
  const deliveryFee = getDeliveryFee(customer.deliveryMethod, subtotal);
  if (body.expectedDeliveryFee !== undefined && deliveryFee !== body.expectedDeliveryFee) {
    return NextResponse.json({
      code: "DELIVERY_CHANGED",
      now: Date.now(),
      error: "Стоимость доставки изменилась. Проверьте итоговую сумму и подтвердите заказ ещё раз.",
    }, { status: 409 });
  }
  const total = subtotal + deliveryFee;
  const paymentMethod: PaymentMethod = customer.paymentMethod;

  if (paymentMethod === "yookassa" && !isYooKassaConfigured()) {
    return NextResponse.json(
      { error: "Онлайн-оплата временно недоступна" },
      { status: 503 },
    );
  }

  if (!isAdvantShopConfigured()) {
    return NextResponse.json(
      { error: "Интеграция с AdvantShop не настроена" },
      { status: 503 },
    );
  }

  try {
    const sequentialNumber = String(await allocateNextOrderNumber());

    let orderId = sequentialNumber;
    let advantshopOrderId: number | undefined;

    const uploadEnabled = isAdvantShopOrdersEnabled();
    let uploadFailed = false;
    if (uploadEnabled) {
      try {
        const advantshop = await submitAdvantShopOrder({
          orderNumber: sequentialNumber,
          customer,
          // Packaging is a storefront bonus, not a catalog SKU.
          items: body.items.filter(item => !isCartGift(item)),
          deliveryFee,
        });
        orderId = advantshop.advantshopOrderNumber;
        advantshopOrderId = advantshop.advantshopOrderId;
        console.info("[orders] AdvantShop accepted", orderId);
      } catch (error) {
        console.error("[orders] AdvantShop upload unconfirmed", orderId, error instanceof Error ? error.name : "Error");
        if (paymentMethod === "yookassa") {
          return NextResponse.json({ error: "Не удалось создать заказ в магазине" }, { status: 502 });
        }
        uploadFailed = true;
      }
    }

    const order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customer,
      items: body.items,
      subtotal,
      deliveryFee,
      total,
      advantshopOrderId,
      advantshopOrderNumber: orderId,
    };
    const response: Record<string, unknown> = {
      id: orderId,
      advantshopOrderId,
      advantshopOrderNumber: orderId,
      deliveryFee,
      total,
      paymentMethod,
    };

    if (paymentMethod === "yookassa") {
      const payment = await createYooKassaPayment({
        orderId,
        amount: total,
        description: `Заказ ${orderId} — Синоним`,
        customerPhone: customer.phone,
      });

      const paymentUrl = payment.confirmation?.confirmation_url;
      if (!paymentUrl) {
        throw new Error("ЮKassa не вернула ссылку на оплату");
      }

      response.paymentId = payment.id;
      response.paymentUrl = paymentUrl;
      response.paymentStatus = payment.status;
      await savePendingNotification(order, payment.id);
    } else if (uploadFailed || (!uploadEnabled && process.env.NODE_ENV === "production")) {
      try {
        await notifyOrder(order, "⚠️ Проверьте заказ в AdvantShop. Если его нет, внесите вручную.\n\n");
      } catch {
        return NextResponse.json({ error: "Не удалось подтвердить заказ. Свяжитесь с магазином." }, { status: 503 });
      }
    } else {
      await notifyOrder(order).catch(() => console.error("[MAX] notification failed", orderId));
    }

    const client = body.metrikaClientId || request.headers.get("cookie")?.match(/(?:^|;\s*)_ym_uid=(\d+)/)?.[1];
    if (typeof client === "string") {
      const receiptMethod = paymentMethod === "on_receipt"
        ? customer.deliveryMethod === "pickup" ? "office" : "cdek_cod"
        : undefined;
      await rememberOrder(orderId, total, client, response.paymentId as string | undefined, receiptMethod)
        .catch(() => console.error("[metrika] order attribution unavailable"));
    }
    return NextResponse.json(response);
  } catch (error) {
    console.error("Order/payment error:", error);
    const raw =
      error instanceof Error ? error.message : "Не удалось оформить заказ";
    const looksLikeStock =
      /нет в наличии|недоступ|остат|amount|available|quantity/i.test(raw);
    const message = looksLikeStock
      ? "К сожалению, эти изделия закончились. Пожалуйста, подберите вместо них другие. У нас ещё много чего есть."
      : raw;
    return NextResponse.json(
      { error: message, code: looksLikeStock ? "OUT_OF_STOCK" : undefined },
      { status: looksLikeStock ? 409 : 502 },
    );
  }
}
