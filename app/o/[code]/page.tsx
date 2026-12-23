import { notFound } from "next/navigation";
import OrderForm from "@/components/OrderForm";
import { catalogProducts } from "@/lib/catalog";
import { freeDeliveryFrom, one, type Agent } from "@/lib/db";
import { SiteHeader, SiteFooter } from "@/components/Site";

export const dynamic = "force-dynamic";

export default async function AgentOrderPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const agent = await one<Agent>("select * from agents where ref = $1 and active", [code]);
  if (!agent) notFound();
  const [products, freeFrom] = await Promise.all([catalogProducts(), freeDeliveryFrom()]);
  return (
    <>
      <SiteHeader cta={false} />
      <main className="narrow">
        <h1 className="page-title">Заказ для магазина</h1>
        <div className="agent-chip">Ваш агент: <b>{agent.name}</b>{agent.phone && <span className="muted"> · {agent.phone}</span>}</div>
        <OrderForm products={products} agentCode={agent.ref} freeFrom={freeFrom} />
      </main>
      <SiteFooter />
    </>
  );
}
