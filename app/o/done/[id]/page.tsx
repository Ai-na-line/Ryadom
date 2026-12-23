import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/Site";

export default async function Done({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <SiteHeader cta={false} />
      <main className="narrow">
        <div className="done">
          <div className="done-icon" aria-hidden>✓</div>
          <h1>Заказ № {Number(id) || ""} принят</h1>
          <p>Спасибо! Мы подтвердим заказ и согласуем время доставки по телефону или в WhatsApp.
            Оплата при получении через Kaspi.</p>
          <Link href="/" className="btn btn-dark">На главную</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
