import { getDemoProducts, isProductVisible } from "./adminProducts";
import type { Category, Product } from "../types";
import type { FilterKey } from "../config/filters";
import { speciesName } from "../config/catalog";
import { normalize } from "../utils/format";
export interface CatalogQuery {
  query?: string;
  species?: string;
  category?: Category;
  sort?: string;
  filters?: Partial<Record<FilterKey, string>>;
}
export const filterValue = (p: Product, key: FilterKey) =>
  key === "marca" ? p.brand : key === "preco" ? "" : (p.attributes[key] ?? "");
export const catalog = {
  all: () =>
    getDemoProducts()
      .filter(isProductVisible)
      .sort((a, b) => a.salesRank - b.salesRank),
  byId: (id: string) =>
    getDemoProducts().find(
      (p) => isProductVisible(p) && (p.id === id || p.slug === id),
    ),
  search: ({
    query = "",
    species = "",
    category,
    sort = "",
    filters = {},
  }: CatalogQuery = {}) => {
    const terms = normalize(query)
      .split(/\s+/)
      .filter((word) => word && word !== "para" && word !== "de");
    function matches(p: Product) {
      if (!terms.length) return true;
      const text = normalize(
        [
          p.name,
          p.brand,
          p.category,
          p.size,
          ...p.species.map(speciesName),
        ].join(" "),
      );
      return terms.every((term) => text.includes(term));
    }
    const result = getDemoProducts().filter(
      (p) =>
        isProductVisible(p) &&
        matches(p) &&
        (!species || p.species.some((s) => s === species)) &&
        (!category || p.category === category) &&
        Object.entries(filters).every(([key, value]) => {
          if (!value) return true;
          if (key === "preco")
            return value === "ate-25"
              ? p.priceCents <= 2500
              : value === "25-50"
                ? p.priceCents > 2500 && p.priceCents <= 5000
                : value === "acima-50"
                  ? p.priceCents > 5000
                  : true;
          return filterValue(p, key as FilterKey) === value;
        }),
    );
    return result.sort((a, b) =>
      sort === "price-asc"
        ? a.priceCents - b.priceCents
        : sort === "price-desc"
          ? b.priceCents - a.priceCents
          : a.salesRank - b.salesRank,
    );
  },
};
