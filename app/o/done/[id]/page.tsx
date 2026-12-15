import Link from "next/link";

export default async function Done({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <header className="top"><div className="in"><Link href="/" className="logo">Рядом</Link></div></header>
      <main>
        <h1>Заказ № {Number(id) || ""} принят</h1>
        <p className="success">Спасибо! Дистрибьютор подтвердит заказ и согласует время доставки по телефону или в WhatsApp.
          Оплата при получении через Kaspi.</p>
        <p><Link href="/">На главную</Link></p>
      </main>
    </>
  );
}
