const asset = (path: string) => import.meta.env.BASE_URL + path;

export const brand = {
  name: "Pet Cat & Cia",
  logo: asset("brand/logo-header-transparente.png"),
  logoWidth: 2172,
  logoHeight: 724,
  // Enquadramento visual: o raster original permanece intacto.
  logoViewBox: "443 35 1290 648",
  headerLogo: asset("brand/logo-header-transparente.png"),
  headerLogoWidth: 2172,
  headerLogoHeight: 724,
  // Remove apenas as margens transparentes do arquivo durante a exibição.
  headerLogoViewBox: "443 35 1290 648",
  favicon: asset("favicon.svg"),
  hero: asset("images/hero-banho-recorte.png"),
  provisional: true,
};
