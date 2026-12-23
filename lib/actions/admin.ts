"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, setAdminCookie, clearAdminCookie, isAdmin, newCode } from "@/lib/auth";
import { q, pool } from "@/lib/db";
import { STATUSES, normalizePhone, type Status } from "@/lib/calc";

async function guard() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function login(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  if (!checkPassword(String(form.get("password") || ""))) return { error: "Неверный пароль." };
  await setAdminCookie();
  redirect("/admin");
}

export async function logout() {
  await clearAdminCookie();
  redirect("/admin/login");
}

export async function setStatus(form: FormData) {
  await guard();
  const id = Number(form.get("id"));
  const status = String(form.get("status")) as Status;
  if (!(status in STATUSES)) return;
  await q(
    `update orders set status = $1::text,
       delivered_at = case when $1::text in ('delivered','paid') then coalesce(delivered_at, now()) else delivered_at end,
       paid_at = case when $1::text = 'paid' then coalesce(paid_at, now()) else null end
     where id = $2`,
    [status, id],
  );
  revalidatePath("/admin");
  revalidatePath(`/admin/orders/${id}`);
}

export async function assignDriver(form: FormData) {
  await guard();
  const id = Number(form.get("id"));
  const driver = Number(form.get("driver_id")) || null;
  await q(
    `update orders set driver_id = $1::int,
       status = case when $1::int is not null and status in ('new','confirmed') then 'on_route' else status end
     where id = $2`,
    [driver, id],
  );
  revalidatePath("/admin");
  revalidatePath(`/admin/orders/${id}`);
}

export async function addPerson(form: FormData) {
  await guard();
  const kind = String(form.get("kind"));
  const name = String(form.get("name") || "").trim();
  const phone = normalizePhone(String(form.get("phone") || "")) ?? String(form.get("phone") || "").trim();
  const extra = String(form.get("extra") || "").trim();
  if (!name) return;
  if (kind === "agent") {
    await q("insert into agents (name, phone, district, code, ref) values ($1,$2,$3,$4,$5)", [name, phone, extra, newCode(12), newCode(6)]);
  } else if (kind === "driver") {
    await q("insert into drivers (name, phone, route, code) values ($1,$2,$3,$4)", [name, phone, extra, newCode(12)]);
  }
  revalidatePath("/admin/people");
}

export async function togglePerson(form: FormData) {
  await guard();
  const table = String(form.get("kind")) === "driver" ? "drivers" : "agents";
  await q(`update ${table} set active = not active where id = $1`, [Number(form.get("id"))]);
  revalidatePath("/admin/people");
}

function int(form: FormData, key: string): number {
  const n = Number(form.get(key));
  if (!Number.isInteger(n) || n < 0) throw new Error(`Неверное значение: ${key}`);
  return n;
}

export async function saveProduct(form: FormData) {
  await guard();
  const id = Number(form.get("id")) || null;
  const vals = [
    String(form.get("name") || "").trim(), String(form.get("volume") || "").trim(), String(form.get("scents") || "").trim(),
    int(form, "lavon_price"), int(form, "owner_share"), int(form, "agent_share"), int(form, "driver_share"),
    form.get("active") === "on", int(form, "sort"), String(form.get("image") || "").trim(),
  ];
  if (!vals[0]) return;
  if (id) {
    await q(
      `update products set name=$1, volume=$2, scents=$3, lavon_price=$4, owner_share=$5, agent_share=$6,
       driver_share=$7, active=$8, sort=$9, image=$10 where id=$11`, [...vals, id]);
  } else {
    await q(
      `insert into products (name, volume, scents, lavon_price, owner_share, agent_share, driver_share, active, sort, image)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, vals);
  }
  revalidatePath("/admin/products");
  revalidatePath("/");
}

export async function saveSettings(form: FormData) {
  await guard();
  await pool().query(
    "insert into settings (key, value) values ('free_delivery_from', $1) on conflict (key) do update set value = excluded.value",
    [String(int(form, "free_delivery_from"))],
  );
  revalidatePath("/admin/products");
}
