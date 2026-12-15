import { q, type Product } from "./db";
import { shopPrice } from "./calc";

export type CatalogItem = {
  key: string; productId: number; name: string; volume: string; scent: string; price: number;
};

/** Строки каталога: по одной на каждый аромат товара (или одна, если ароматов нет). */
export async function catalog(): Promise<CatalogItem[]> {
  const products = await q<Product>("select * from products where active order by sort, id");
  const items: CatalogItem[] = [];
  for (const p of products) {
    const scents = p.scents.split(",").map((s) => s.trim()).filter(Boolean);
    const list = scents.length ? scents : [""];
    for (const scent of list) {
      items.push({
        key: `${p.id}:${scent}`, productId: p.id, name: p.name, volume: p.volume, scent, price: shopPrice(p),
      });
    }
  }
  return items;
}
