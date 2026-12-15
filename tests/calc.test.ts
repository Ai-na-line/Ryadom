import { test } from "node:test";
import assert from "node:assert/strict";
import { shopPrice, splitOrder, tenge, normalizePhone, weekStart } from "../lib/calc.ts";

const dish = { lavon_price: 550, owner_share: 100, agent_share: 60, driver_share: 40 };
const gel = { lavon_price: 1400, owner_share: 100, agent_share: 300, driver_share: 200 };

test("цена магазину складывается из долей", () => {
  assert.equal(shopPrice(dish), 750);
  assert.equal(shopPrice(gel), 2000);
});

test("пример заказа из концепции: 18 посуды и 6 гелей", () => {
  const s = splitOrder([{ ...dish, qty: 18 }, { ...gel, qty: 6 }], { hasAgent: true, hasDriver: true });
  assert.deepEqual(s, { total: 25500, lavon: 18300, owner: 2400, agent: 2880, driver: 1920 });
});

test("без агента его доля остаётся дистрибьютору", () => {
  const s = splitOrder([{ ...dish, qty: 10 }], { hasAgent: false, hasDriver: true });
  assert.equal(s.agent, 0);
  assert.equal(s.owner, 1600);
  assert.equal(s.total, s.lavon + s.owner + s.agent + s.driver);
});

test("неверные количества пропускаются", () => {
  const s = splitOrder([{ ...dish, qty: 0 }, { ...dish, qty: -2 }, { ...dish, qty: 1.5 }], { hasAgent: true, hasDriver: true });
  assert.equal(s.total, 0);
});

test("тенге форматируются с пробелами", () => {
  assert.equal(tenge(25500), "25 500 ₸");
});

test("телефоны нормализуются", () => {
  assert.equal(normalizePhone("8 (701) 234-56-78"), "+77012345678");
  assert.equal(normalizePhone("+7 701 234 56 78"), "+77012345678");
  assert.equal(normalizePhone("12345"), null);
});

test("неделя начинается в понедельник по Алматы", () => {
  // Воскресенье 21:00 UTC = понедельник 02:00 в Алматы
  const w = weekStart(new Date("2026-12-20T21:00:00Z"));
  assert.equal(w.toISOString(), "2026-12-20T19:00:00.000Z");
});
