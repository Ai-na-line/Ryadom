import Link from "next/link";
import { catalog } from "@/lib/catalog";
import { freeDeliveryFrom } from "@/lib/db";
import { tenge } from "@/lib/calc";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [items, freeFrom] = await Promise.all([catalog(), freeDeliveryFrom()]);
  return (
    <>
      <header className="top"><div className="in">
        <Link href="/" className="logo">Рядом</Link>
        <nav><Link href="/o">Сделать заказ</Link></nav>
      </div></header>
      <main>
        <h1>Бытовая химия Lavon для магазинов Алматы</h1>
        <p>Казахстанское производство (Актау). Оптовые цены для магазинов, доставка по Алматы
          бесплатно от {tenge(freeFrom)}.</p>
        <div className="tablewrap"><table>
          <thead><tr><th>Товар</th><th>Объём</th><th>Аромат</th><th className="num">Цена магазину</th></tr></thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.key}><td>{i.name}</td><td>{i.volume}</td><td>{i.scent || "—"}</td><td className="num">{tenge(i.price)}</td></tr>
            ))}
          </tbody>
        </table></div>
        <p style={{ marginTop: 16 }}><Link className="btn" href="/o">Заказать для магазина</Link></p>
        <p className="muted small">Агенты и газелисты входят по личной ссылке, которую выдаёт дистрибьютор.</p>
      </main>
    </>
  );
}
