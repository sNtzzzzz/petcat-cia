import { useEffect, useReducer } from "react";
import {
  DEMO_PRODUCTS_EVENT,
  DEMO_PRODUCTS_KEY,
} from "../services/adminProducts";

// Keep an open store page current when the local panel changes another tab.
export function useCatalogUpdates() {
  const [, refresh] = useReducer((n) => n + 1, 0);
  useEffect(() => {
    const update = () => refresh();
    const external = (e: StorageEvent) => {
      if (e.key === DEMO_PRODUCTS_KEY || e.key === null) update();
    };
    window.addEventListener(DEMO_PRODUCTS_EVENT, update);
    window.addEventListener("storage", external);
    return () => {
      window.removeEventListener(DEMO_PRODUCTS_EVENT, update);
      window.removeEventListener("storage", external);
    };
  }, []);
}
