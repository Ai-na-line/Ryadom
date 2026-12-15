import Link from "next/link";
import AdminHeader from "@/components/AdminHeader";
import { requireAdmin } from "@/lib/guard";
import { payouts } from "@/lib/payouts";
import { tenge, weekStart } from "@/lib/calc";

export const dynamic = "force-dynamic";
const DAY = 864e5;

function fmt(d: Date) {
  return d.toLocaleDateString("ru-RU", { timeZone: "Asia/Almaty", day: "numeric", month: "long" });
}

export default async function Payouts({ searchParams }: { searchParams: Promise<{ w?: string }> }) {
  await requireAdmin();
  const shift = Number((await searchParams).w) || 0; // 0 = текущая неделя, -1 = прошлая
  const from = new Date(weekStart(new Date()).getTime() + shift * 7 * DAY);
  const to = new Date(from.getTime() + 7 * DAY);
  const { agents, drivers, totals } = await payouts(from, to);

  return (
    <>
      <AdminHeader />
      <main>
        <h1>Выплаты за неделю</h1>
        <div className="row">
          <Link href={`/admin/payouts?w=${shift - 1}`}>← раньше</Link>
          <b>{fmt(from)} — {fmt(new Date(to.getTime() - DAY))}</b>
          {shift < 0 && <Link href={`/admin/payouts?w=${shift + 1}`}>позже →</Link>}
        </div>
        <p className="muted small">Считаются заказы, которые магазины оплатили на этой неделе (статус «Оплачен»).</p>
        <div className="grid">
          <div className="card">Оплачено магазинами<div className="kpi">{tenge(totals.total)}</div><div className="small muted">заказов: {totals.orders}</div></div>
          <div className="card">Перевести Лавону<div className="kpi">{tenge(totals.lavon)}</div></div>
          <div className="card">Ваш доход<div className="kpi">{tenge(totals.owner)}</div></div>
          <div className="card">Агентам и газелистам<div className="kpi">{tenge(totals.agent + totals.driver)}</div></div>
        </div>
        <h2>Агентам</h2>
        <Table rows={agents} />
        <h2>Газелистам</h2>
        <Table rows={drivers} />
      </main>
    </>
  );
}

function Table({ rows }: { rows: { id: number; name: string; phone: string; orders: number; amount: number }[] }) {
  if (!rows.length) return <p className="card muted">Нет оплаченных заказов за эту неделю.</p>;
  return (
    <div className="tablewrap"><table>
      <thead><tr><th>Имя</th><th>Телефон</th><th className="num">Заказов</th><th className="num">К выплате</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.id}><td>{r.name}</td><td>{r.phone}</td><td className="num">{r.orders}</td><td className="num"><b>{tenge(r.amount)}</b></td></tr>)}</tbody>
    </table></div>
  );
}
