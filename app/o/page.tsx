import OrderForm from "@/components/OrderForm";
import { catalogProducts } from "@/lib/catalog";
import { freeDeliveryFrom } from "@/lib/db";
import { SiteHeader, SiteFooter } from "@/components/Site";

export const dynamic = "force-dynamic";

export default async function OrderPage() {
  const [products, freeFrom] = await Promise.all([catalogProducts(), freeDeliveryFrom()]);
  return (
    <>
      <SiteHeader cta={false} />
      <main className="narrow">
        <h1 className="page-title">Заказ для магазина</h1>
        <p className="muted">Укажите количество, данные магазина и отправьте. Мы перезвоним для подтверждения.</p>
        <OrderForm products={products} freeFrom={freeFrom} />
      </main>
      <SiteFooter />
    </>
  );
}
