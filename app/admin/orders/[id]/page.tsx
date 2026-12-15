import Link from "next/link";
import { notFound } from "next/navigation";
import AdminHeader from "@/components/AdminHeader";
import { requireAdmin } from "@/lib/guard";
import { one, q, type Driver } from "@/lib/db";
import { STATUSES, STATUS_ORDER, splitOrder, tenge, type Status } from "@/lib/calc";
import { setStatus, assignDriver } from "@/lib/actions/admin";

export const dynamic = "force-dynamic";

type Order = {
  id: number; status: Status; total: number; comment: string; created_at: Date; agent_id: number | null; driver_id: number | null;
  shop: string; address: string; district: string; owner_name: string; phone: string; agent: string | null; driver: string | null;
};
type Item = { name: string; volume: string; scent: string; qty: number; price: number;
  lavon_price: number; owner_share: number; agent_share: number; driver_share: number };

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  const o = await one<Order>(
    `select o.*, s.name as shop, s.address, s.district, s.owner_name, s.phone, a.name as agent, d.name as driver
     from orders o join shops s on s.id = o.shop_id left join agents a on a.id = o.agent_id
     left join drivers d on d.id = o.driver_id where o.id = $1`, [id]);
  if (!o) notFound();
  const items = await q<Item>(
    `select p.name, p.volume, i.scent, i.qty, i.price, i.lavon_price, i.owner_share, i.agent_share, i.driver_share
     from order_items i join products p on p.id = i.product_id where i.order_id = $1 order by i.id`, [id]);
  const drivers = await q<Driver>("select * from drivers where active order by name");
  const split = splitOrder(items, { hasAgent: !!o.agent_id, hasDriver: !!o.driver_id });
  const wa = o.phone.replace(/\D/g, "");

  return (
    <>
      <AdminHeader />
      <main>
        <p><Link href="/admin">← Все заказы</Link></p>
        <h1>Заказ № {o.id} <span className={`badge ${o.status}`}>{STATUSES[o.status]}</span></h1>
        <div className="card">
          <b>{o.shop}</b><div>{o.address}{o.district && `, ${o.district}`}</div>
          <div>{o.owner_name} {o.phone} · <a href={`https://wa.me/${wa}`} target="_blank">WhatsApp</a></div>
          {o.comment && <p className="notice">{o.comment}</p>}
          <div className="small muted">Агент: {o.agent ?? "нет"} · создан {o.created_at.toLocaleString("ru-RU", { timeZone: "Asia/Almaty" })}</div>
        </div>
        <div className="tablewrap"><table>
          <thead><tr><th>Товар</th><th className="num">Кол-во</th><th className="num">Цена</th><th className="num">Сумма</th></tr></thead>
          <tbody>{items.map((i, k) => (
            <tr key={k}><td>{i.name}, {i.volume}{i.scent && ` · ${i.scent}`}</td><td className="num">{i.qty}</td>
              <td className="num">{tenge(i.price)}</td><td className="num">{tenge(i.price * i.qty)}</td></tr>))}
            <tr><td colSpan={3}><b>Итого</b></td><td className="num"><b>{tenge(o.total)}</b></td></tr>
          </tbody>
        </table></div>

        <h2>Распределение денег</h2>
        <div className="grid">
          <div className="card">Лавону<div className="kpi">{tenge(split.lavon)}</div></div>
          <div className="card">Вам<div className="kpi">{tenge(split.owner)}</div></div>
          <div className="card">Агенту<div className="kpi">{tenge(split.agent)}</div></div>
          <div className="card">Газелисту<div className="kpi">{tenge(split.driver)}</div></div>
        </div>

        <h2>Газелист</h2>
        <form action={assignDriver} className="row">
          <input type="hidden" name="id" value={o.id} />
          <select name="driver_id" defaultValue={o.driver_id ?? ""} style={{ maxWidth: 320 }}>
            <option value="">— не назначен —</option>
            {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}{d.route && ` (${d.route})`}</option>)}
          </select>
          <button>Назначить</button>
        </form>

        <h2>Статус</h2>
        <div className="row">
          {STATUS_ORDER.filter((s) => s !== o.status).map((s) => (
            <form key={s} action={setStatus}>
              <input type="hidden" name="id" value={o.id} /><input type="hidden" name="status" value={s} />
              <button className={s === "cancelled" ? "secondary small" : "small"}>{STATUSES[s]}</button>
            </form>))}
        </div>
        <p className="small muted">Выплаты агенту и газелисту считаются по заказам со статусом «Оплачен».</p>
      </main>
    </>
  );
}
