import Link from "next/link";
import { notFound } from "next/navigation";
import OrderForm from "@/components/OrderForm";
import { catalog } from "@/lib/catalog";
import { freeDeliveryFrom, one, type Agent } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AgentOrderPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const agent = await one<Agent>("select * from agents where ref = $1 and active", [code]);
  if (!agent) notFound();
  const [items, freeFrom] = await Promise.all([catalog(), freeDeliveryFrom()]);
  return (
    <>
      <header className="top"><div className="in"><Link href="/" className="logo">Рядом</Link></div></header>
      <main>
        <h1>Заказ для магазина</h1>
        <p className="muted">Ваш агент: {agent.name}{agent.phone && `, ${agent.phone}`}</p>
        <OrderForm items={items} agentCode={agent.ref} freeFrom={freeFrom} />
      </main>
    </>
  );
}
