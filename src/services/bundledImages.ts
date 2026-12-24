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

export function imageKind(src: string) {
  if (/^data:/i.test(src)) {
    if (
      src.length > 666700 ||
      !/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+={0,2}$/i.test(src)
    )
      return null;
    try {
      const bytes = atob(
        src.slice(src.indexOf(",") + 1, src.indexOf(",") + 17),
      );
      if (
        src.startsWith("data:image/png;") &&
        bytes.startsWith("\x89PNG\r\n\x1a\n")
      )
        return "local";
      if (
        src.startsWith("data:image/jpeg;") &&
        bytes.startsWith("\xff\xd8\xff")
      )
        return "local";
      if (
        src.startsWith("data:image/webp;") &&
        bytes.startsWith("RIFF") &&
        bytes.slice(8, 12) === "WEBP"
      )
        return "local";
    } catch {
      /* Incomplete header. */
    }
    return null;
  }
  try {
    const url = new URL(src, location.origin);
    if (url.username || url.password || /[\s\\]/.test(src)) return null;
    if (
      src.startsWith(asset("images/")) &&
      url.origin === location.origin &&
      url.pathname.startsWith(asset("images/"))
    )
      return "local";
    if (/^https:\/\//i.test(src) && url.protocol === "https:") return "remote";
  } catch {
    /* Invalid or incomplete URL. */
  }
  return null;
}
