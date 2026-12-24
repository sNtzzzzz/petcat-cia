import { products as seedProducts } from "../data/products";
import type { Product } from "../types";

// Armazenamento exclusivamente demonstrativo: local a ESTE navegador.
// Nunca usar para permissões, pagamento, estoque real ou dados pessoais.
const KEY = "petcat.admin-demo.products.v1";
const EVENT = "petcat-demo-products-changed";
export type EditableProduct = Product & { available?: boolean; stock?: number };
export const DEMO_PRODUCTS_EVENT = EVENT;
export const DEMO_PRODUCTS_KEY = KEY;
export function productLimit(p: EditableProduct): number {
  return Math.max(0, Math.min(99, Math.floor(p.stock ?? 99)));
}

// Reuse the decoded catalog across product lookups, including uploaded images.
let readError = false;
export function catalogReadFailed() {
  return readError;
}
let previous: string | null = null;
let snapshot: EditableProduct[] = [...seedProducts];
export function getDemoProducts(): EditableProduct[] {
  try {
    readError = false;
    const raw = localStorage.getItem(KEY);
    if (raw === previous) return snapshot;
    const data = raw === null ? seedProducts : JSON.parse(raw);
    const ids = new Set<string>();
    if (
      !Array.isArray(data) ||
      !data.every((p) => {
        if (!p || typeof p.id !== "string" || !p.id || ids.has(p.id))
          return false;
        ids.add(p.id);
        return (
          ["name", "brand", "size", "description", "slug", "category"].every(
            (k) => typeof p[k] === "string",
          ) &&
          Array.isArray(p.species) &&
          p.species.every((s: unknown) => typeof s === "string") &&
          p.attributes &&
          typeof p.attributes === "object" &&
          Object.values(p.attributes).every((v) => typeof v === "string") &&
          Number.isSafeInteger(p.priceCents) &&
          p.priceCents >= 0 &&
          (p.stock === undefined ||
            (Number.isSafeInteger(p.stock) && p.stock >= 0)) &&
          (p.available === undefined || typeof p.available === "boolean") &&
          typeof p.image?.src === "string" &&
          (p.image.viewBox === undefined ||
            typeof p.image.viewBox === "string") &&
          Number.isFinite(p.image.width) &&
          Number.isFinite(p.image.height)
        );
      })
    )
      throw Error("Catálogo inválido");
    previous = raw;
    snapshot = [...data];
    return snapshot;
  } catch {
    readError = true;
    // Never replace unreadable storage when opening the editor.
    return [...seedProducts];
  }
}

export function saveDemoProducts(items: EditableProduct[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}
export function resetDemoProducts(): boolean {
  try {
    localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}
export function isProductVisible(p: EditableProduct): boolean {
  return p.available !== false && (p.stock === undefined || p.stock > 0);
}
