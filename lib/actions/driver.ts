"use server";
import { revalidatePath } from "next/cache";
import { q } from "@/lib/db";

/** Газелист отмечает доставку. Код подтверждает, что заказ его. */
export async function markDelivered(form: FormData) {
  const code = String(form.get("code"));
  const id = Number(form.get("id"));
  await q(
    `update orders o set status = 'delivered', delivered_at = now()
     from drivers d where d.id = o.driver_id and d.code = $1 and d.active and o.id = $2 and o.status in ('confirmed','on_route')`,
    [code, id]);
  revalidatePath(`/driver/${code}`);
}
