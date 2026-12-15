import { notFound } from "next/navigation";
import { one, q, type Driver } from "@/lib/db";
import { STATUSES, tenge, weekStart, type Status } from "@/lib/calc";
import { markDelivered } from "@/lib/actions/driver";

export const dynamic = "force-dynamic";

type Row = { id: number; status: Status; total: number; shop: string; address: string; district: string; phone: string; comment: string; earn: number; items: string };

export default async function DriverCabinet({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const d = await one<Driver>("select * from drivers where code = $1 and active", [code]);
  if (!d) notFound();
  const rows = await q<Row>(
    `select o.id, o.status, o.total, o.comment, s.name as shop, s.address, s.district, s.phone,
       coalesce(sum(i.driver_share * i.qty),0)::int as earn,
       string_agg(p.name || ' ' || p.volume || case when i.scent <> '' then ' (' || i.scent || ')' else '' end || ' × ' || i.qty, '; ' order by i.id) as items
     from orders o join shops s on s.id = o.shop_id join order_items i on i.order_id = o.id join products p on p.id = i.product_id
     where o.driver_id = $1 and (o.status in ('confirmed','on_route') or o.delivered_at > now() - interval '7 days')
     group by o.id, s.id order by o.status = 'delivered', o.status = 'paid', s.district, o.id`, [d.id]);
  const ws = weekStart(new Date());
  const earned = (await one<{ week: number }>(
    `select coalesce(sum(i.driver_share*i.qty),0)::int as week from orders o join order_items i on i.order_id = o.id
     where o.driver_id = $1 and o.status = 'paid' and o.paid_at >= $2`, [d.id, ws]))!;
  const todo = rows.filter((r) => r.status === "confirmed" || r.status === "on_route");

  return (
    <main>
      <h1>Газелист: {d.name}</h1>
      <div className="grid">
        <div className="card">Доставить<div className="kpi">{todo.length}</div></div>
        <div className="card">Заработано на этой неделе<div className="kpi">{tenge(earned.week)}</div></div>
      </div>
      <h2>Заказы</h2>
      {rows.length === 0 && <p className="card muted">Сейчас заказов нет.</p>}
      {rows.map((r) => (
        <div key={r.id} className="card">
          <div className="row spread"><b>№ {r.id} · {r.shop}</b><span className={`badge ${r.status}`}>{STATUSES[r.status]}</span></div>
          <div>{r.address}{r.district && `, ${r.district}`} · <a href={`tel:${r.phone}`}>{r.phone}</a></div>
          <div className="small">{r.items}</div>
          {r.comment && <div className="notice small">{r.comment}</div>}
          <div className="row spread" style={{ marginTop: 8 }}>
            <span className="small muted">Сумма заказа {tenge(r.total)} (магазин платит через Kaspi) · ваша доля {tenge(r.earn)}</span>
            {(r.status === "confirmed" || r.status === "on_route") && (
              <form action={markDelivered}><input type="hidden" name="code" value={code} /><input type="hidden" name="id" value={r.id} />
                <button>Доставлено</button></form>)}
          </div>
        </div>))}
    </main>
  );
}
