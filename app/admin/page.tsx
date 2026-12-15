import Link from "next/link";
import AdminHeader from "@/components/AdminHeader";
import { requireAdmin } from "@/lib/guard";
import { q } from "@/lib/db";
import { STATUSES, STATUS_ORDER, tenge, type Status } from "@/lib/calc";

export const dynamic = "force-dynamic";

type Row = {
  id: number; status: Status; total: number; created_at: Date; shop: string; address: string; district: string;
  phone: string; agent: string | null; driver: string | null;
};

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = status && status in STATUSES ? status : null;
  const rows = await q<Row>(
    `select o.id, o.status, o.total, o.created_at, s.name as shop, s.address, s.district, s.phone,
            a.name as agent, d.name as driver
     from orders o join shops s on s.id = o.shop_id
     left join agents a on a.id = o.agent_id left join drivers d on d.id = o.driver_id
     where ($1::text is null or o.status = $1::text)
     order by o.created_at desc limit 300`, [filter]);
  const counts = await q<{ status: Status; n: number }>("select status, count(*)::int as n from orders group by status");
  const n = Object.fromEntries(counts.map((c) => [c.status, c.n]));

  return (
    <>
      <AdminHeader />
      <main>
        <h1>Заказы</h1>
        <div className="row small">
          <Link href="/admin">Все</Link>
          {STATUS_ORDER.map((s) => <Link key={s} href={`/admin?status=${s}`}>{STATUSES[s]} ({n[s] || 0})</Link>)}
        </div>
        {rows.length === 0 ? <p className="card muted">Заказов пока нет. Раздайте агентам их ссылки на странице «Агенты и газелисты».</p> : (
          <div className="tablewrap" style={{ marginTop: 12 }}><table>
            <thead><tr><th>№</th><th>Дата</th><th>Магазин</th><th>Агент</th><th>Газелист</th><th className="num">Сумма</th><th>Статус</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/admin/orders/${r.id}`}>{r.id}</Link></td>
                <td className="small">{r.created_at.toLocaleString("ru-RU", { timeZone: "Asia/Almaty", dateStyle: "short", timeStyle: "short" })}</td>
                <td>{r.shop}<div className="small muted">{r.address}{r.district && `, ${r.district}`} · {r.phone}</div></td>
                <td>{r.agent ?? "—"}</td><td>{r.driver ?? "—"}</td>
                <td className="num">{tenge(r.total)}</td>
                <td><span className={`badge ${r.status}`}>{STATUSES[r.status]}</span></td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </main>
    </>
  );
}
