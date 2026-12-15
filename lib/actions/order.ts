"use server";

import { redirect } from "next/navigation";
import { pool, type Product, type Agent } from "@/lib/db";
import { normalizePhone, shopPrice } from "@/lib/calc";

export type OrderState = { error?: string };

export async function createOrder(_prev: OrderState, form: FormData): Promise<OrderState> {
  const shopName = String(form.get("shop_name") || "").trim();
  const address = String(form.get("address") || "").trim();
  const district = String(form.get("district") || "").trim();
  const ownerName = String(form.get("owner_name") || "").trim();
  const phone = normalizePhone(String(form.get("phone") || ""));
  const comment = String(form.get("comment") || "").trim().slice(0, 1000);
  const agentCode = String(form.get("agent_code") || "").trim();

  if (!shopName || !address) return { error: "Укажите название и адрес магазина." };
  if (!phone) return { error: "Укажите телефон в формате +7 7XX XXX XX XX." };

  const wanted: { productId: number; scent: string; qty: number }[] = [];
  for (const [k, v] of form.entries()) {
    if (!k.startsWith("qty:")) continue;
    const qty = Number(v);
    if (!Number.isInteger(qty) || qty <= 0) continue;
    if (qty > 10000) return { error: "Слишком большое количество." };
    const [, id, ...rest] = k.split(":");
    wanted.push({ productId: Number(id), scent: rest.join(":"), qty });
  }
  if (!wanted.length) return { error: "Добавьте хотя бы один товар." };

  const client = await pool().connect();
  let orderId: number;
  try {
    await client.query("begin");
    const agent = agentCode
      ? (await client.query<Agent>("select * from agents where ref = $1 and active", [agentCode])).rows[0]
      : undefined;

    const ids = [...new Set(wanted.map((w) => w.productId))];
    const prods = (await client.query<Product>("select * from products where id = any($1) and active", [ids])).rows;
    const byId = new Map(prods.map((p) => [p.id, p]));

    // Магазин узнаём по телефону; агент, который привёл его первым, остаётся за ним.
    const shop = (await client.query<{ id: number; agent_id: number | null }>(
      `insert into shops (name, address, district, owner_name, phone, agent_id)
       values ($1,$2,$3,$4,$5,$6)
       on conflict (phone) do update set name = excluded.name, address = excluded.address,
         district = coalesce(nullif(excluded.district, ''), shops.district),
         owner_name = coalesce(nullif(excluded.owner_name, ''), shops.owner_name),
         agent_id = coalesce(shops.agent_id, excluded.agent_id)
       returning id, agent_id`,
      [shopName, address, district, ownerName, phone, agent?.id ?? null],
    )).rows[0];

    const order = (await client.query<{ id: number }>(
      "insert into orders (shop_id, agent_id, comment) values ($1,$2,$3) returning id",
      [shop.id, shop.agent_id, comment],
    )).rows[0];

    let total = 0;
    for (const w of wanted) {
      const p = byId.get(w.productId);
      if (!p) continue;
      const price = shopPrice(p);
      total += price * w.qty;
      await client.query(
        `insert into order_items (order_id, product_id, scent, qty, price, lavon_price, owner_share, agent_share, driver_share)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [order.id, p.id, w.scent, w.qty, price, p.lavon_price, p.owner_share, p.agent_share, p.driver_share],
      );
    }
    if (total === 0) {
      await client.query("rollback");
      return { error: "Выбранные товары недоступны." };
    }
    await client.query("update orders set total = $1 where id = $2", [total, order.id]);
    await client.query("commit");
    orderId = order.id;
  } catch (e) {
    await client.query("rollback");
    console.error(e);
    return { error: "Не удалось сохранить заказ. Попробуйте ещё раз." };
  } finally {
    client.release();
  }
  redirect(`/o/done/${orderId}`);
}
