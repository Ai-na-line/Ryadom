import AdminHeader from "@/components/AdminHeader";
import { requireAdmin } from "@/lib/guard";
import { q, type Agent, type Driver } from "@/lib/db";
import { baseUrl } from "@/lib/url";
import { addPerson, togglePerson } from "@/lib/actions/admin";

export const dynamic = "force-dynamic";

function waShare(phone: string, text: string) {
  const d = phone.replace(/\D/g, "");
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}

export default async function People() {
  await requireAdmin();
  const base = await baseUrl();
  const agents = await q<Agent & { shops: number }>(
    "select a.*, (select count(*)::int from shops s where s.agent_id = a.id) as shops from agents a order by a.active desc, a.name");
  const drivers = await q<Driver>("select * from drivers order by active desc, name");

  return (
    <>
      <AdminHeader />
      <main>
        <h1>Агенты и газелисты</h1>
        <p className="muted small">У каждого своя ссылка. Агент отправляет магазинам ссылку на заказ, а сам смотрит заказы и заработок в кабинете.
          Ссылки секретные: передавайте их только самому человеку.</p>

        <h2>Агенты</h2>
        <form action={addPerson} className="card row">
          <input type="hidden" name="kind" value="agent" />
          <input name="name" placeholder="Имя" required style={{ flex: 2, minWidth: 160 }} />
          <input name="phone" placeholder="Телефон" style={{ flex: 2, minWidth: 160 }} />
          <input name="extra" placeholder="Район" style={{ flex: 2, minWidth: 140 }} />
          <button>Добавить агента</button>
        </form>
        {agents.map((a) => {
          const orderLink = `${base}/o/${a.ref}`;
          const cabinet = `${base}/agent/${a.code}`;
          return (
            <div key={a.id} className="card" style={{ opacity: a.active ? 1 : 0.5 }}>
              <div className="row spread">
                <div><b>{a.name}</b> <span className="muted">{a.district} · {a.phone} · магазинов: {a.shops}</span></div>
                <form action={togglePerson}><input type="hidden" name="kind" value="agent" /><input type="hidden" name="id" value={a.id} />
                  <button className="secondary small">{a.active ? "Отключить" : "Включить"}</button></form>
              </div>
              <label>Ссылка для заказов магазинов</label><code className="link">{orderLink}</code>
              <label>Личный кабинет агента</label><code className="link">{cabinet}</code>
              {a.phone && <p className="small"><a target="_blank" href={waShare(a.phone,
                `Здравствуйте, ${a.name}! Ваш кабинет агента «Рядом»: ${cabinet}\nСсылка для заказов магазинов: ${orderLink}`)}>Отправить ссылки в WhatsApp</a></p>}
            </div>);
        })}

        <h2>Газелисты</h2>
        <form action={addPerson} className="card row">
          <input type="hidden" name="kind" value="driver" />
          <input name="name" placeholder="Имя" required style={{ flex: 2, minWidth: 160 }} />
          <input name="phone" placeholder="Телефон" style={{ flex: 2, minWidth: 160 }} />
          <input name="extra" placeholder="Маршрут / районы" style={{ flex: 2, minWidth: 140 }} />
          <button>Добавить газелиста</button>
        </form>
        {drivers.map((d) => {
          const cabinet = `${base}/driver/${d.code}`;
          return (
            <div key={d.id} className="card" style={{ opacity: d.active ? 1 : 0.5 }}>
              <div className="row spread">
                <div><b>{d.name}</b> <span className="muted">{d.route} · {d.phone}</span></div>
                <form action={togglePerson}><input type="hidden" name="kind" value="driver" /><input type="hidden" name="id" value={d.id} />
                  <button className="secondary small">{d.active ? "Отключить" : "Включить"}</button></form>
              </div>
              <label>Кабинет газелиста</label><code className="link">{cabinet}</code>
              {d.phone && <p className="small"><a target="_blank" href={waShare(d.phone,
                `Здравствуйте, ${d.name}! Ваш кабинет газелиста «Рядом»: ${cabinet}`)}>Отправить ссылку в WhatsApp</a></p>}
            </div>);
        })}
      </main>
    </>
  );
}
