import { isMaxNotifyConfigured } from "@/lib/max/config";
import { isAdvantShopConfigured, isAdvantShopOrdersEnabled } from "@/lib/advantshop/config";

// Checkout sends notifications server-side. Only expose readiness, never recipients.
export function GET() {
  const serverKey = process.env.ADVANTSHOP_SERVER_API_KEY?.trim() || process.env.ADVANTSHOP_API_KEY?.trim();
  return Response.json({
    maxConfigured: isMaxNotifyConfigured(),
    orderUploadConfigured: isAdvantShopOrdersEnabled() && isAdvantShopConfigured() && Boolean(serverKey),
  }, { headers: { "Cache-Control": "no-store" } });
}
