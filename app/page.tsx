import Link from "next/link";
import { catalogProducts } from "@/lib/catalog";
import { freeDeliveryFrom } from "@/lib/db";
import { tenge } from "@/lib/calc";
import { SiteHeader, SiteFooter, ScentDot, ProductPhoto } from "@/components/Site";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [products, freeFrom] = await Promise.all([catalogProducts(), freeDeliveryFrom()]);
  return (
    <>
      <SiteHeader />
      <section className="hero"><div className="in">
        <p className="eyebrow">Для магазинов Алматы</p>
        <h1>Бытовая химия Lavon по оптовой цене, с доставкой до вашего магазина</h1>
        <p className="lead">Казахстанское производство, Актау. Заказ за пару минут с телефона,
          привезём по вашему району, оплата при получении.</p>
        <div className="hero-cta">
          <Link href="/o" className="btn btn-gold">Заказать для магазина</Link>
          <a href="#catalog" className="btn btn-ghost">Смотреть цены</a>
        </div>
        <ul className="perks">
          <li><b>Бесплатная доставка</b><span>от {tenge(freeFrom)}</span></li>
          <li><b>Оплата Kaspi</b><span>при получении товара</span></li>
          <li><b>Сделано в Казахстане</b><span>прямо от производителя</span></li>
        </ul>
      </div></section>

      <main>
        <h2 id="catalog" className="section-title">Каталог и цены</h2>
        <div className="products">
          {products.map((p) => (
            <article className="product" key={p.id}>
              <ProductPhoto src={p.image} alt={p.name} />
              <div className="product-body">
                <h3>{p.name}</h3>
                <div className="muted">{p.volume}</div>
                {p.items.some((i) => i.scent) && (
                  <ul className="scents">
                    {p.items.map((i) => <li key={i.key}><ScentDot scent={i.scent} />{i.scent}</li>)}
                  </ul>
                )}
                <div className="product-foot">
                  <div><div className="price">{tenge(p.price)}</div><div className="muted small">цена магазину за штуку</div></div>
                  <Link href="/o" className="btn btn-dark btn-sm">Заказать</Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <h2 className="section-title">Как это работает</h2>
        <ol className="steps">
          <li><b>Оставляете заказ</b><span>Здесь на сайте или через своего агента в районе.</span></li>
          <li><b>Подтверждаем</b><span>Позвоним или напишем в WhatsApp, согласуем время.</span></li>
          <li><b>Привозим</b><span>Газелист доставит товар вместе со своим обычным маршрутом.</span></li>
          <li><b>Оплачиваете</b><span>Через Kaspi, когда товар уже у вас.</span></li>
        </ol>

        <div className="cta-band">
          <div><b>Готовы попробовать?</b><div className="small">Минимум хлопот: выберите товар и количество, остальное сделаем мы.</div></div>
          <Link href="/o" className="btn btn-gold">Сделать заказ</Link>
        </div>
        <p className="muted small center">Агенты и газелисты входят по личной ссылке, которую выдаёт дистрибьютор.</p>
      </main>
      <SiteFooter />
    </>
  );
}
