import { holidayDelivery } from "@/lib/checkout";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ShippingPage } from "@/components/shipping/ShippingPage";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata = buildPageMetadata({
  title: "Доставка и оплата — Синоним",
  description:
    "Самовывоз с оплатой в офисе в Москве или доставка СДЭК по России наложенным платежом.",
  path: "/shipping",
});
export const dynamic = "force-dynamic";

export default function ShippingRoute() {
  return (
    <>
      <Header />
      <main>
        <ShippingPage initialHoliday={holidayDelivery()} />
      </main>
      <Footer />
    </>
  );
}
