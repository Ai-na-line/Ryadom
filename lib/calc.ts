// Чистые функции расчёта цен и выплат (без базы данных), покрыты тестами.

export type Shares = {
  lavon_price: number;
  owner_share: number;
  agent_share: number;
  driver_share: number;
};

/** Цена для магазина = цена Лавона + доля дистрибьютора + доля агента + доля газелиста. */
export function shopPrice(p: Shares): number {
  return p.lavon_price + p.owner_share + p.agent_share + p.driver_share;
}

export type Line = Shares & { qty: number };

export type Split = {
  total: number;
  lavon: number;
  owner: number;
  agent: number;
  driver: number;
};

/** Делит сумму заказа между Лавоном, дистрибьютором, агентом и газелистом. */
export function splitOrder(lines: Line[], opts: { hasAgent: boolean; hasDriver: boolean }): Split {
  const s: Split = { total: 0, lavon: 0, owner: 0, agent: 0, driver: 0 };
  for (const l of lines) {
    if (!Number.isInteger(l.qty) || l.qty <= 0) continue;
    s.total += shopPrice(l) * l.qty;
    s.lavon += l.lavon_price * l.qty;
    s.owner += l.owner_share * l.qty;
    s.agent += l.agent_share * l.qty;
    s.driver += l.driver_share * l.qty;
  }
  // Если агента или газелиста нет, их доля остаётся дистрибьютору.
  if (!opts.hasAgent) {
    s.owner += s.agent;
    s.agent = 0;
  }
  if (!opts.hasDriver) {
    s.owner += s.driver;
    s.driver = 0;
  }
  return s;
}

/** Форматирует тенге: 25500 -> "25 500 ₸". */
export function tenge(n: number): string {
  return `${Math.round(n).toLocaleString("ru-RU").replace(/ |,/g, " ")} ₸`;
}

/** Нормализует казахстанский номер к виду +7XXXXXXXXXX или возвращает null. */
export function normalizePhone(raw: string): string | null {
  const d = raw.replace(/\D/g, "");
  let core = d;
  if (d.length === 11 && (d.startsWith("8") || d.startsWith("7"))) core = d.slice(1);
  if (core.length !== 10 || !core.startsWith("7")) return null;
  return `+7${core}`;
}

export const STATUSES = {
  new: "Новый",
  confirmed: "Подтверждён",
  on_route: "У газелиста",
  delivered: "Доставлен",
  paid: "Оплачен",
  cancelled: "Отменён",
} as const;
export type Status = keyof typeof STATUSES;
export const STATUS_ORDER: Status[] = ["new", "confirmed", "on_route", "delivered", "paid", "cancelled"];

/** Начало недели (понедельник 00:00) по времени Алматы (UTC+5), в UTC. */
export function weekStart(d: Date): Date {
  const offsetMs = 5 * 3600 * 1000;
  const local = new Date(d.getTime() + offsetMs);
  const day = (local.getUTCDay() + 6) % 7; // 0 = понедельник
  const startLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - day);
  return new Date(startLocal - offsetMs);
}
