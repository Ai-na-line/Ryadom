import Link from "next/link";
import OrderForm from "@/components/OrderForm";
import { catalog } from "@/lib/catalog";
import { freeDeliveryFrom } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function OrderPage() {
  const [items, freeFrom] = await Promise.all([catalog(), freeDeliveryFrom()]);
  return (
    <>
      <header className="top"><div className="in"><Link href="/" className="logo">Рядом</Link></div></header>
      <main><h1>Заказ для магазина</h1><OrderForm items={items} freeFrom={freeFrom} /></main>
    </>
  );
}
