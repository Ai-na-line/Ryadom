"use client";

import { useActionState, useMemo, useState } from "react";
import { createOrder, type OrderState } from "@/lib/actions/order";
import type { CatalogItem } from "@/lib/catalog";

const DISTRICTS = ["Алатауский", "Алмалинский", "Ауэзовский", "Бостандыкский", "Жетысуский", "Медеуский", "Наурызбайский", "Турксибский"];

function tenge(n: number) {
  return `${n.toLocaleString("ru-RU").replace(/ |,/g, " ")} ₸`;
}

export default function OrderForm({ items, agentCode, freeFrom }: { items: CatalogItem[]; agentCode?: string; freeFrom: number }) {
  const [state, action, pending] = useActionState<OrderState, FormData>(createOrder, {});
  const [qty, setQty] = useState<Record<string, number>>({});
  const total = useMemo(() => items.reduce((s, i) => s + (qty[i.key] || 0) * i.price, 0), [qty, items]);

  return (
    <form action={action}>
      {agentCode && <input type="hidden" name="agent_code" value={agentCode} />}
      <h2>Товары</h2>
      <div className="tablewrap"><table>
        <thead><tr><th>Товар</th><th className="num">Цена</th><th className="num">Кол-во, шт.</th></tr></thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.key}>
              <td>{i.name}, {i.volume}{i.scent && <div className="muted small">аромат: {i.scent}</div>}</td>
              <td className="num">{tenge(i.price)}</td>
              <td className="num">
                <input type="number" min={0} step={1} inputMode="numeric" name={`qty:${i.productId}:${i.scent}`}
                  value={qty[i.key] ?? ""} placeholder="0"
                  onChange={(e) => setQty({ ...qty, [i.key]: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} />
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>

      <h2>Магазин</h2>
      <div className="card">
        <label>Название магазина *</label><input name="shop_name" required />
        <label>Адрес *</label><input name="address" required placeholder="улица, дом" />
        <label>Район</label>
        <select name="district" defaultValue=""><option value="">—</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select>
        <label>Имя владельца или закупщика</label><input name="owner_name" />
        <label>Телефон (WhatsApp) *</label><input name="phone" required inputMode="tel" placeholder="+7 7XX XXX XX XX" />
        <label>Комментарий</label><textarea name="comment" rows={2} placeholder="удобное время доставки и т. п." />
      </div>

      {state.error && <p className="error">{state.error}</p>}
      <div className="sticky row spread">
        <div>
          <div className="total">{tenge(total)}</div>
          {total > 0 && total < freeFrom && <div className="small muted">До бесплатной доставки: {tenge(freeFrom - total)}</div>}
        </div>
        <button disabled={pending || total === 0}>{pending ? "Отправляем…" : "Отправить заказ"}</button>
      </div>
    </form>
  );
}
