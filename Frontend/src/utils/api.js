export const CART_API = "http://127.0.0.1:8000/api/cart";
export const PRODUCT_API = "http://127.0.0.1:8000/api/product";
export const ORDER_API = "http://127.0.0.1:8000/api/order";
export const PAGE_SIZE = 12;

export function getImageUrl(url) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const filename = url.split("/").pop();
  return `/src/images/products/${filename}`;
}

export async function apiCall(method, base, path, body = null) {
  const opts = { method, headers: { "Content-Type": "application/json" } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(base + path, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || "Request failed");
  return data;
}
