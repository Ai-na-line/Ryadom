import { notFound } from "next/navigation";
import { one, q, type Agent } from "@/lib/db";
import { baseUrl } from "@/lib/url";
import { STATUSES, tenge, weekStart, type Status } from "@/lib/calc";

export const dynamic = "force-dynamic";

type Row = { id: number; status: Status; total: number; created_at: Date; shop: string; earn: number };

export default async function AgentCabinet({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const agent = await one<Agent>("select * from agents where code = $1 and active", [code]);
  if (!agent) notFound();
  const base = await baseUrl();
  const link = `${base}/o/${agent.ref}`;
  const orders = await q<Row>(
    `select o.id, o.status, o.total, o.created_at, s.name as shop, coalesce(sum(i.agent_share * i.qty),0)::int as earn
     from orders o join shops s on s.id = o.shop_id join order_items i on i.order_id = o.id
     where o.agent_id = $1 group by o.id, s.name order by o.created_at desc limit 200`, [agent.id]);
  const shops = await q<{ name: string; address: string; phone: string }>(
    "select name, address, phone from shops where agent_id = $1 order by name", [agent.id]);
  const ws = weekStart(new Date());
  const earned = (await one<{ week: number; all: number; pending: number }>(
    `select coalesce(sum(case when o.status='paid' and o.paid_at >= $2 then i.agent_share*i.qty end),0)::int as week,
            coalesce(sum(case when o.status='paid' then i.agent_share*i.qty end),0)::int as all,
            coalesce(sum(case when o.status in ('new','confirmed','on_route','delivered') then i.agent_share*i.qty end),0)::int as pending
     from orders o join order_items i on i.order_id = o.id where o.agent_id = $1`, [agent.id, ws]))!;
  const share = `https://wa.me/?text=${encodeURIComponent(`Здравствуйте! Бытовая химия Lavon (Казахстан) для вашего магазина. Прайс и заказ с бесплатной доставкой по Алматы: ${link}`)}`;

  return (
    <main>
      <h1>Кабинет агента: {agent.name}</h1>
      <div className="grid">
        <div className="card">Заработано на этой неделе<div className="kpi">{tenge(earned.week)}</div></div>
        <div className="card">Ожидает оплаты магазином<div className="kpi">{tenge(earned.pending)}</div></div>
        <div className="card">Всего заработано<div className="kpi">{tenge(earned.all)}</div></div>
      </div>
      <h2>Ваша ссылка для магазинов</h2>
      <div className="card">
        <code className="link">{link}</code>
        <p><a className="btn" href={share} target="_blank">Отправить магазину в WhatsApp</a></p>
        <p className="small muted">Магазин, который впервые закажет по вашей ссылке, закрепляется за вами. Вы получаете долю и с его повторных заказов.</p>
      </div>
      <h2>Заказы ваших магазинов</h2>
      {orders.length === 0 ? <p className="card muted">Пока нет заказов.</p> : (
        <div className="tablewrap"><table>
          <thead><tr><th>№</th><th>Магазин</th><th className="num">Сумма</th><th className="num">Ваша доля</th><th>Статус</th></tr></thead>
          <tbody>{orders.map((o) => (
            <tr key={o.id}><td>{o.id}</td><td>{o.shop}</td><td className="num">{tenge(o.total)}</td>
              <td className="num">{o.status === "cancelled" ? "—" : tenge(o.earn)}</td>
              <td><span className={`badge ${o.status}`}>{STATUSES[o.status]}</span></td></tr>))}
          </tbody>
        </table></div>)}
      <h2>Ваши магазины ({shops.length})</h2>
      {shops.map((s, k) => <div key={k} className="card small"><b>{s.name}</b> · {s.address} · {s.phone}</div>)}
    </main>
  );
}
