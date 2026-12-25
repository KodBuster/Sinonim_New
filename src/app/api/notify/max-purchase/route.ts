import { isMaxNotifyConfigured } from "@/lib/max/config";
import { checkOrderApi } from "@/lib/advantshop/client";
import { isAdvantShopConfigured, isAdvantShopOrdersEnabled } from "@/lib/advantshop/config";

// Checkout sends notifications server-side. Only expose readiness, never recipients.
export async function GET() {
  const serverKey = process.env.ADVANTSHOP_SERVER_API_KEY?.trim() || process.env.ADVANTSHOP_API_KEY?.trim();
  const orderUploadConfigured = isAdvantShopOrdersEnabled() && isAdvantShopConfigured() && Boolean(serverKey);
  return Response.json({
    maxConfigured: isMaxNotifyConfigured(),
    orderUploadConfigured,
    orderApi: orderUploadConfigured ? await checkOrderApi() : "disabled",
  }, { headers: { "Cache-Control": "no-store" } });
}
