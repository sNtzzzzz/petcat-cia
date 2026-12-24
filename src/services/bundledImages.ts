const asset = (path: string) => import.meta.env.BASE_URL + path;
const replacements = new Map([
  [asset("images/products.png"), asset("images/products-alpha.png")],
  [
    asset("images/catalogo-extra.png"),
    asset("images/catalogo-extra-alpha.png"),
  ],
]);

// Presentation-only compatibility for old local demo catalogs. Never rewrite
// localStorage records or touch data URLs, remote images or user uploads.
export function bundledImageSource(src: string): string {
  return replacements.get(src) ?? src;
}
