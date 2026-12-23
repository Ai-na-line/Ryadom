import Link from "next/link";

export function SiteHeader({ cta = true }: { cta?: boolean }) {
  return (
    <header className="site-head"><div className="in">
      <Link href="/" className="brand" aria-label="Рядом — на главную">
        <span className="brand-mark" aria-hidden>Р</span>
        <span className="brand-name">Рядом</span>
      </Link>
      {cta && <Link href="/o" className="btn btn-gold btn-sm">Сделать заказ</Link>}
    </div></header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-foot"><div className="in">
      <div><b>Рядом</b> — казахстанские товары для магазинов Алматы.</div>
      <div className="muted small">Дистрибьютор Lavon в Алматы. Оплата при получении через Kaspi.</div>
    </div></footer>
  );
}

const SCENT_COLORS: Record<string, string> = {
  "гранат": "#9b1b30", "лимон": "#e3a512", "яблоко-груша": "#6aa84f", "яблоко": "#6aa84f",
  "апельсин": "#f08a24", "лаванда": "#8e6cc0",
};

export function ScentDot({ scent }: { scent: string }) {
  const c = SCENT_COLORS[scent.toLowerCase()] ?? "#9aa1ab";
  return <span className="scent-dot" style={{ background: c }} aria-hidden />;
}

export function ProductPhoto({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="photo">
      {src ? <img src={src} alt={alt} loading="lazy" /> : <div className="photo-empty" aria-hidden>Lavon</div>}
    </div>
  );
}
