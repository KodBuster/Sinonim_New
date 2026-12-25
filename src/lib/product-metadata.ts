import type { ProductDetails } from "@/lib/products";

function jewelryName(product: ProductDetails) {
  // Older catalog names may already include the metal and insert weight.
  return product.name.split(/ из серебра/i)[0].replace(/^Браслет теннисный$/i, "Теннисный браслет");
}

function hasMultipleStones(product: ProductDetails) {
  return /алмазами|алмазов|\d+\s*брил/i.test(product.description ?? "");
}

export function buildProductTitle(product: ProductDetails): string {
  const stones = hasMultipleStones(product) ? "синтетическими алмазами" : "синтетическим алмазом";
  return `${jewelryName(product)} из серебра 925 с ${stones} — Синоним`;
}

export function buildProductMetaDescription(product: ProductDetails): string {
  const stones = hasMultipleStones(product)
    ? "огранёнными синтетическими алмазами"
    : "огранённым синтетическим алмазом";
  const name = jewelryName(product).replace(/^./, (letter) => letter.toLowerCase());
  const first = `Купить ${name} из серебра 925 с ${stones}.`;
  const coating = /родиев|родирован/i.test(product.metal + " " + product.description);
  const extra = coating ? "Родиевое покрытие, гарантия 2 года." : "Гарантия 2 года.";
  const full = `${first} ${extra} Доставка по России.`;
  return full.length <= 160 ? full : `${first} Гарантия 2 года. Доставка по России.`;
}
