import { useId, useState } from "react";
import type { Product, ProductImageData } from "../types";
import { useTheme } from "../context/ThemeContext";
import { imageKind, bundledImageSource } from "../services/bundledImages";
export function CatalogImage({
  image,
  label,
}: {
  image: ProductImageData;
  label: string;
}) {
  const clip = useId();
  const [failed, setFailed] = useState<string>();
  const { remoteImages } = useTheme();
  const kind = imageKind(image.src);
  if (kind === "remote" && !remoteImages)
    return <span className="muted">Imagem externa bloqueada</span>;
  if (!kind || failed === image.src)
    return <span className="muted">Imagem indisponível</span>;
  if (!image.viewBox)
    return (
      <img
        src={bundledImageSource(image.src)}
        alt={label}
        width={image.width}
        height={image.height}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(image.src)}
        className="product-image"
      />
    );
  const [x, y, width, height] = image.viewBox.split(" ").map(Number);
  return (
    <svg
      className="product-image"
      viewBox={image.viewBox}
      role="img"
      aria-label={label}
    >
      <defs>
        <clipPath id={clip}>
          <rect x={x} y={y} width={width} height={height} />
        </clipPath>
      </defs>
      <image
        onError={() => setFailed(image.src)}
        href={bundledImageSource(image.src)}
        width={image.width}
        height={image.height}
        clipPath={"url(#" + clip + ")"}
      />
    </svg>
  );
}
export function ProductImage({ product }: { product: Product }) {
  return (
    <CatalogImage
      image={product.image}
      label={"Imagem ilustrativa de " + product.name + ", " + product.size}
    />
  );
}
