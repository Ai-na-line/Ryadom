import AdminHeader from "@/components/AdminHeader";
import { requireAdmin } from "@/lib/guard";
import { q, freeDeliveryFrom, type Product } from "@/lib/db";
import { shopPrice, tenge } from "@/lib/calc";
import { saveProduct, saveSettings } from "@/lib/actions/admin";

export const dynamic = "force-dynamic";

function ProductForm({ p }: { p?: Product }) {
  return (
    <form action={saveProduct} className="card">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="row spread"><b>{p ? p.name : "Новый товар"}</b>{p && <span>Цена магазину: <b>{tenge(shopPrice(p))}</b></span>}</div>
      <label>Название</label><input name="name" defaultValue={p?.name} required />
      <div className="row">
        <div style={{ flex: 1 }}><label>Объём</label><input name="volume" defaultValue={p?.volume} required /></div>
        <div style={{ flex: 3 }}><label>Ароматы через запятую</label><input name="scents" defaultValue={p?.scents} /></div>
      </div>
      <label>Фото (адрес картинки, например /products/dish-premium.jpg)</label><input name="image" defaultValue={p?.image} />
      <div className="row">
        <div><label>Цена Лавона</label><input type="number" name="lavon_price" defaultValue={p?.lavon_price ?? 0} min={0} required /></div>
        <div><label>Вам</label><input type="number" name="owner_share" defaultValue={p?.owner_share ?? 100} min={0} required /></div>
        <div><label>Агенту</label><input type="number" name="agent_share" defaultValue={p?.agent_share ?? 0} min={0} required /></div>
        <div><label>Газелисту</label><input type="number" name="driver_share" defaultValue={p?.driver_share ?? 0} min={0} required /></div>
        <div><label>Порядок</label><input type="number" name="sort" defaultValue={p?.sort ?? 0} min={0} required /></div>
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <label style={{ margin: 0 }}><input type="checkbox" name="active" defaultChecked={p?.active ?? true} style={{ width: "auto" }} /> В продаже</label>
        <button>{p ? "Сохранить" : "Добавить"}</button>
      </div>
    </form>
  );
}

export default async function Products() {
  await requireAdmin();
  const products = await q<Product>("select * from products order by sort, id");
  const freeFrom = await freeDeliveryFrom();
  return (
    <>
      <AdminHeader />
      <main>
        <h1>Товары и цены</h1>
        <p className="muted small">Цена магазину = цена Лавона + ваша доля + доля агента + доля газелиста. Изменения цен действуют для новых заказов.</p>
        {products.map((p) => <ProductForm key={p.id} p={p} />)}
        <ProductForm />
        <h2>Доставка</h2>
        <form action={saveSettings} className="card row">
          <label style={{ margin: 0 }}>Бесплатная доставка от, ₸</label>
          <input type="number" name="free_delivery_from" defaultValue={freeFrom} min={0} style={{ width: 120 }} />
          <button>Сохранить</button>
        </form>
      </main>
    </>
  );
}
