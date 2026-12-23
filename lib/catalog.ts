import { q, type Product } from "./db";
import { shopPrice } from "./calc";

export type CatalogItem = {
  key: string; productId: number; name: string; volume: string; scent: string; price: number; image: string;
};

export type CatalogProduct = {
  id: number; name: string; volume: string; price: number; image: string; items: CatalogItem[];
};

/** Товары в продаже, у каждого — строки по ароматам (или одна строка, если ароматов нет). */
export async function catalogProducts(): Promise<CatalogProduct[]> {
  const products = await q<Product>("select * from products where active order by sort, id");
  return products.map((p) => {
    const scents = p.scents.split(",").map((s) => s.trim()).filter(Boolean);
    const price = shopPrice(p);
    const items = (scents.length ? scents : [""]).map((scent) => ({
      key: `${p.id}:${scent}`, productId: p.id, name: p.name, volume: p.volume, scent, price, image: p.image,
    }));
    return { id: p.id, name: p.name, volume: p.volume, price, image: p.image, items };
  });
}

/** Плоский список строк каталога. */
export async function catalog(): Promise<CatalogItem[]> {
  return (await catalogProducts()).flatMap((p) => p.items);
}
