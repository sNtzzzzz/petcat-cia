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

export function getDemoProducts(): EditableProduct[] {
  try {
    const stored = localStorage.getItem(KEY);
    if (!stored) return [...seedProducts];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [...seedProducts];
    // Carregamos somente registros com os campos essenciais válidos.
    return parsed.filter(
      (p): p is EditableProduct =>
        p !== null &&
        typeof p === "object" &&
        typeof p.id === "string" &&
        typeof p.name === "string" &&
        typeof p.priceCents === "number" &&
        Number.isFinite(p.priceCents) &&
        typeof p.category === "string" &&
        Array.isArray(p.species) &&
        typeof p.image === "object" &&
        p.image !== null &&
        typeof p.image.src === "string",
    );
  } catch {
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
export function resetDemoProducts(): void {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}
export function isProductVisible(p: EditableProduct): boolean {
  return p.available !== false && (p.stock === undefined || p.stock > 0);
}
