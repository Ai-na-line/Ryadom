"use client";

import { useActionState, useMemo, useState } from "react";
import { createOrder, type OrderState } from "@/lib/actions/order";
import type { CatalogProduct } from "@/lib/catalog";
import { ScentDot, ProductPhoto } from "@/components/Site";

const DISTRICTS = ["Алатауский", "Алмалинский", "Ауэзовский", "Бостандыкский", "Жетысуский", "Медеуский", "Наурызбайский", "Турксибский"];

function tenge(n: number) {
  return `${n.toLocaleString("ru-RU").replace(/ |,/g, " ")} ₸`;
}

export default function OrderForm({ products, agentCode, freeFrom }: { products: CatalogProduct[]; agentCode?: string; freeFrom: number }) {
  const [state, action, pending] = useActionState<OrderState, FormData>(createOrder, {});
  const [qty, setQty] = useState<Record<string, number>>({});
  const items = useMemo(() => products.flatMap((p) => p.items), [products]);
  const total = useMemo(() => items.reduce((s, i) => s + (qty[i.key] || 0) * i.price, 0), [qty, items]);
  const count = useMemo(() => Object.values(qty).reduce((s, n) => s + n, 0), [qty]);
  const set = (key: string, n: number) => setQty({ ...qty, [key]: Math.max(0, Math.min(9999, Math.floor(n) || 0)) });

  return (
    <form action={action} className="order">
      {agentCode && <input type="hidden" name="agent_code" value={agentCode} />}
      <h2 className="step-title"><span>1</span> Товары</h2>
      {products.map((p) => (
        <div className="order-product" key={p.id}>
          <div className="order-product-head">
            <ProductPhoto src={p.image} alt={p.name} />
            <div>
              <div className="order-name">{p.name}</div>
              <div className="muted small">{p.volume} · <b className="ink">{tenge(p.price)}</b> за шт.</div>
            </div>
          </div>
          {p.items.map((i) => (
            <div className="qty-row" key={i.key}>
              <div className="qty-label">{i.scent ? <><ScentDot scent={i.scent} />{i.scent}</> : "Количество"}</div>
              <div className="stepper">
                <button type="button" aria-label="Меньше" onClick={() => set(i.key, (qty[i.key] || 0) - 1)} disabled={!qty[i.key]}>−</button>
                <input type="number" min={0} step={1} inputMode="numeric" name={`qty:${i.productId}:${i.scent}`}
                  aria-label={`Количество${i.scent ? `, ${i.scent}` : ""}`}
                  value={qty[i.key] || ""} placeholder="0" onChange={(e) => set(i.key, Number(e.target.value))} />
                <button type="button" aria-label="Больше" onClick={() => set(i.key, (qty[i.key] || 0) + 1)}>+</button>
              </div>
            </div>
          ))}
        </div>
      ))}

      <h2 className="step-title"><span>2</span> Магазин</h2>
      <div className="card fields">
        <div className="field wide"><label htmlFor="f-shop">Название магазина *</label><input id="f-shop" name="shop_name" required /></div>
        <div className="field wide"><label htmlFor="f-addr">Адрес *</label><input id="f-addr" name="address" required placeholder="улица, дом" /></div>
        <div className="field"><label htmlFor="f-dist">Район</label>
          <select id="f-dist" name="district" defaultValue=""><option value="">Не выбран</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select></div>
        <div className="field"><label htmlFor="f-owner">Имя владельца или закупщика</label><input id="f-owner" name="owner_name" /></div>
        <div className="field wide"><label htmlFor="f-phone">Телефон (WhatsApp) *</label><input id="f-phone" name="phone" required inputMode="tel" placeholder="+7 7XX XXX XX XX" /></div>
        <div className="field wide"><label htmlFor="f-comm">Комментарий</label><textarea id="f-comm" name="comment" rows={2} placeholder="удобное время доставки и т. п." /></div>
      </div>

      {state.error && <p className="error">{state.error}</p>}
      <div className="checkout">
        <div>
          <div className="muted small">{count > 0 ? `${count} шт.` : "Выберите товары"}</div>
          <div className="total">{tenge(total)}</div>
          {total > 0 && (total < freeFrom
            ? <div className="small hint">До бесплатной доставки: {tenge(freeFrom - total)}</div>
            : <div className="small ok">Доставка бесплатно</div>)}
        </div>
        <button className="btn btn-gold" disabled={pending || total === 0}>{pending ? "Отправляем…" : "Отправить заказ"}</button>
      </div>
    </form>
  );
}
