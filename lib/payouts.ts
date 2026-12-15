import { q } from "./db";

export type PayRow = { id: number; name: string; phone: string; orders: number; amount: number };

/** Выплаты по оплаченным заказам за период [from, to). */
export async function payouts(from: Date, to: Date) {
  const agents = await q<PayRow>(
    `select a.id, a.name, a.phone, count(distinct o.id)::int as orders, coalesce(sum(i.agent_share * i.qty), 0)::int as amount
     from orders o join order_items i on i.order_id = o.id join agents a on a.id = o.agent_id
     where o.status = 'paid' and o.paid_at >= $1 and o.paid_at < $2 group by a.id order by amount desc`, [from, to]);
  const drivers = await q<PayRow>(
    `select d.id, d.name, d.phone, count(distinct o.id)::int as orders, coalesce(sum(i.driver_share * i.qty), 0)::int as amount
     from orders o join order_items i on i.order_id = o.id join drivers d on d.id = o.driver_id
     where o.status = 'paid' and o.paid_at >= $1 and o.paid_at < $2 group by d.id order by amount desc`, [from, to]);
  const totals = (await q<{ orders: number; total: number; lavon: number; owner: number; agent: number; driver: number }>(
    `select count(distinct o.id)::int as orders, coalesce(sum(i.price * i.qty),0)::int as total,
       coalesce(sum(i.lavon_price * i.qty),0)::int as lavon,
       coalesce(sum(i.owner_share * i.qty
         + case when o.agent_id is null then i.agent_share * i.qty else 0 end
         + case when o.driver_id is null then i.driver_share * i.qty else 0 end),0)::int as owner,
       coalesce(sum(case when o.agent_id is not null then i.agent_share * i.qty else 0 end),0)::int as agent,
       coalesce(sum(case when o.driver_id is not null then i.driver_share * i.qty else 0 end),0)::int as driver
     from orders o join order_items i on i.order_id = o.id
     where o.status = 'paid' and o.paid_at >= $1 and o.paid_at < $2`, [from, to]))[0];
  return { agents, drivers, totals };
}
