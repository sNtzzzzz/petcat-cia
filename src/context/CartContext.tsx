import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { CartItem } from "../types";
import { CART_KEY, readCart, saveCart } from "../services/cartStorage";
import { catalog } from "../services/catalog";
import {
  catalogReadFailed,
  DEMO_PRODUCTS_EVENT,
  DEMO_PRODUCTS_KEY,
  productLimit,
} from "../services/adminProducts";

interface CartContextValue {
  items: CartItem[];
  clearCart: () => boolean;
  count: number;
  subtotal: number;
  add: (id: string, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  toast: string;
  undo: (() => void) | null;
  storageFailed: boolean;
  adjustment: string;
}
const CartContext = createContext<CartContextValue | null>(null);

// Always reconcile before rendering consumers, including the first render after reload.
function reconcile(items: CartItem[]) {
  return items.flatMap((item) => {
    const p = catalog.byId(item.productId);
    return p
      ? [{ ...item, quantity: Math.min(item.quantity, productLimit(p)) }]
      : [];
  });
}
export function CartProvider({ children }: { children: ReactNode }) {
  const [storedItems, setItems] = useState<CartItem[]>(readCart);
  const persisted = useRef(JSON.stringify(storedItems));
  const [revision, refresh] = useState(0);
  const [toast, setToast] = useState("");
  const [adjustment, setAdjustment] = useState("");
  const [undoItem, setUndoItem] = useState<CartItem | null>(null);
  const [storageFailed, setStorageFailed] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const items = reconcile(storedItems);
  const serialized = JSON.stringify(items);
  useEffect(() => {
    const update = () => refresh((n) => n + 1);
    const external = (e: StorageEvent) => {
      if (e.key === CART_KEY || e.key === null) {
        const incoming = readCart();
        persisted.current = JSON.stringify(incoming);
        setItems(incoming);
        setUndoItem(null);
        setToast("");
        setAdjustment("");
      }
      if (e.key === DEMO_PRODUCTS_KEY || e.key === null) update();
    };
    window.addEventListener(DEMO_PRODUCTS_EVENT, update);
    window.addEventListener("storage", external);
    return () => {
      window.removeEventListener(DEMO_PRODUCTS_EVENT, update);
      window.removeEventListener("storage", external);
    };
  }, []);
  useEffect(() => {
    const next = reconcile(storedItems);
    if (catalogReadFailed()) {
      setStorageFailed(true);
      return;
    }
    if (JSON.stringify(next) !== JSON.stringify(storedItems)) {
      setItems(next);
      setAdjustment(
        "Carrinho atualizado: itens ocultos, excluídos ou sem estoque foram removidos e quantidades ajustadas ao estoque disponível. Os demais itens foram mantidos.",
      );
      setUndoItem(null);
    }
    // Avoid echoing a synchronized cart back to the other tabs.
    const value = JSON.stringify(next);
    if (value !== persisted.current) {
      const ok = saveCart(next);
      if (ok) persisted.current = value;
      setStorageFailed(!ok);
    } else setStorageFailed(false);
  }, [storedItems, revision, serialized]);
  useEffect(
    () => () => {
      if (timeout.current) clearTimeout(timeout.current);
    },
    [],
  );
  function notify(message: string, removed: CartItem | null = null) {
    setAdjustment("");
    setToast(message);
    setUndoItem(removed);
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = setTimeout(
      () => {
        setToast("");
        setUndoItem(null);
      },
      removed ? 10000 : 3500,
    );
  }
  function add(id: string, quantity = 1) {
    const p = catalog.byId(id);
    if (!p || !Number.isInteger(quantity) || quantity < 1) return;
    const limit = productLimit(p);
    const current = items.find((i) => i.productId === id)?.quantity ?? 0;
    const nextQuantity = Math.min(limit, current + quantity);
    if (nextQuantity === current) {
      notify("Quantidade máxima em estoque já está no carrinho.");
      return;
    }
    setItems((old) => {
      const valid = reconcile(old);
      const existing = valid.find((i) => i.productId === id);
      return existing
        ? valid.map((i) =>
            i.productId === id
              ? { ...i, quantity: Math.min(limit, i.quantity + quantity) }
              : i,
          )
        : [...valid, { productId: id, quantity: Math.min(limit, quantity) }];
    });
    notify(
      current + quantity > limit
        ? "Quantidade ajustada ao estoque disponível."
        : `${p.name} adicionado ao carrinho.`,
    );
  }
  function clearCart() {
    try {
      localStorage.removeItem(CART_KEY);
    } catch {
      return false;
    }
    persisted.current = "[]";
    setItems([]);
    setToast("");
    setUndoItem(null);
    setAdjustment("");
    setStorageFailed(false);
    return true;
  }
  function remove(id: string) {
    const item = items.find((i) => i.productId === id);
    setItems((old) => old.filter((i) => i.productId !== id));
    notify("Produto removido do carrinho.", item ?? null);
  }
  function setQuantity(id: string, quantity: number) {
    const p = catalog.byId(id);
    if (!p || !Number.isInteger(quantity) || quantity < 1) return;
    const limited = Math.min(productLimit(p), quantity);
    setItems((old) =>
      reconcile(old).map((i) =>
        i.productId === id ? { ...i, quantity: limited } : i,
      ),
    );
    if (limited < quantity)
      notify("Quantidade ajustada ao estoque disponível.");
  }
  const undo = undoItem
    ? () => {
        if (!catalog.byId(undoItem.productId)) {
          notify("Este produto não está mais disponível.");
          return;
        }
        add(undoItem.productId, undoItem.quantity);
      }
    : null;
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce(
    (sum, i) => sum + (catalog.byId(i.productId)?.priceCents ?? 0) * i.quantity,
    0,
  );
  return (
    <CartContext.Provider
      value={{
        items,
        count,
        clearCart,
        subtotal,
        add,
        setQuantity,
        remove,
        toast,
        undo,
        storageFailed,
        adjustment,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("CartProvider ausente");
  return value;
}
