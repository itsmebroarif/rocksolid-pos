const DEFAULT_TITLE = "CASHY Point Of Sales — Aplikasi Kasir & Gudang";
const DEFAULT_DESCRIPTION =
  "Aplikasi kasir dan inventory management gratis: kelola produk, transaksi tunai/QRIS, stok gudang, laporan laba rugi, dan cetak struk.";
const DEFAULT_IMAGE = "img/icons/android-chrome-512x512.png";

function absoluteUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const base = (process.env.BASE_URL || "/").replace(/\/$/, "");
  const clean = String(path).replace(/^\//, "");
  return `${window.location.origin}${base}/${clean}`;
}

function setMeta(attribute, key, value) {
  if (!value) return;
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", value);
}

export function setSeo({ title, description, image, path } = {}) {
  const pageTitle = title || DEFAULT_TITLE;
  const pageDescription = description || DEFAULT_DESCRIPTION;
  const pageImage = absoluteUrl(image || DEFAULT_IMAGE);
  const pageUrl = absoluteUrl(path || window.location.pathname);

  document.title = pageTitle;

  setMeta("name", "description", pageDescription);
  setMeta("property", "og:title", pageTitle);
  setMeta("property", "og:description", pageDescription);
  setMeta("property", "og:type", "website");
  setMeta("property", "og:site_name", "CASHY Point Of Sales");
  setMeta("property", "og:url", pageUrl);
  setMeta("property", "og:image", pageImage);
  setMeta("property", "og:image:alt", pageTitle);
  setMeta("name", "twitter:card", "summary_large_image");
  setMeta("name", "twitter:title", pageTitle);
  setMeta("name", "twitter:description", pageDescription);
  setMeta("name", "twitter:image", pageImage);

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.appendChild(canonical);
  }
  canonical.setAttribute("href", pageUrl);
}
