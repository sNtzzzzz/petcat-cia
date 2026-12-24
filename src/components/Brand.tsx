import { useId } from "react";
import { Link } from "react-router-dom";
import { brand } from "../config/brand";

export function BrandImage({
  className = "",
  header = false,
}: {
  className?: string;
  header?: boolean;
}) {
  const id = useId();
  const viewBox = header ? brand.headerLogoViewBox : brand.logoViewBox;
  const [x, y, width, height] = viewBox.split(" ").map(Number);
  const src = header ? brand.headerLogo : brand.logo;
  const imageWidth = header ? brand.headerLogoWidth : brand.logoWidth;
  const imageHeight = header ? brand.headerLogoHeight : brand.logoHeight;
  return (
    <svg
      className={`brand-image ${header ? "brand-image-header" : ""} ${className}`}
      viewBox={viewBox}
      width="190"
      height="96"
      role="img"
      aria-label="Petcat&Cia"
    >
      <defs>
        {/* Reuse the raster alpha, not a traced/redrawn logo. Only its dark-theme
          presentation takes the accessible theme ink; the original is intact. */}
        <mask
          id={id}
          x={x}
          y={y}
          width={width}
          height={height}
          maskUnits="userSpaceOnUse"
          style={{ maskType: "alpha" }}
        >
          <image href={src} width={imageWidth} height={imageHeight} />
        </mask>
      </defs>
      <image
        className="brand-original"
        href={src}
        width={imageWidth}
        height={imageHeight}
      />
      <rect
        className="brand-dark-ink"
        x={x}
        y={y}
        width={width}
        height={height}
        fill="currentColor"
        mask={`url(#${id})`}
      />
    </svg>
  );
}
export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Pet Cat & Cia, início">
      <BrandImage header />
    </Link>
  );
}
