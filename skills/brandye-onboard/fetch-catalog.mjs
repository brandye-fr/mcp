#!/usr/bin/env node
// Reads a Shopify store's public catalog (/products.json) and writes a compact copy for drafting.
// Usage: node fetch-catalog.mjs <store domain> <output file>

import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const PAGE_SIZE = 250;
const MAX_PAGES = 8;
const DESCRIPTION_MAX_LENGTH = 400;
// Node's fetch sends `Accept-Language: *`, which Shopify can answer by redirecting to another market
// (us.example.com, in English). No preference gets the store's primary market and language.
const STOREFRONT_HEADERS = Object.freeze({ "accept-language": "" });

const [, , storeArgument, outputPath] = process.argv;

if (!storeArgument || !outputPath) {
  console.error("Usage: node fetch-catalog.mjs <store domain> <output file>");
  process.exit(1);
}

const storeHost = storeArgument.replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase();

function stripHtml(html) {
  return (html ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function shortenWithNotice(text, maxLength) {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength)}… [shortened from ${text.length} characters]`;
}

function toCompactProduct(product) {
  const prices = product.variants.map((variant) => Number(variant.price)).filter(Number.isFinite);
  return {
    id: product.id,
    handle: product.handle,
    title: product.title,
    vendor: product.vendor,
    productType: product.product_type,
    tags: product.tags,
    description: shortenWithNotice(stripHtml(product.body_html), DESCRIPTION_MAX_LENGTH),
    options: product.options.map((option) => ({ name: option.name, values: option.values })),
    priceMin: prices.length ? Math.min(...prices) : null,
    priceMax: prices.length ? Math.max(...prices) : null,
    available: product.variants.some((variant) => variant.available),
    imageUrl: product.images[0]?.src ?? null,
    url: `https://${storeHost}/products/${product.handle}`,
  };
}

async function fetchPage(page) {
  const response = await fetch(`https://${storeHost}/products.json?limit=${PAGE_SIZE}&page=${page}`, {
    headers: STOREFRONT_HEADERS,
    redirect: "manual",
  });

  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get("location") ?? "";
    throw new Error(
      location.includes("/password")
        ? "The store is password-protected, so its catalog isn't public."
        : `The store redirected to ${location}. Try that domain instead.`,
    );
  }
  if (!response.ok) {
    throw new Error(`The store answered ${response.status} for /products.json.`);
  }

  const body = await response.json();
  return body.products ?? [];
}

async function fetchJsonOrNull(path) {
  try {
    const response = await fetch(`https://${storeHost}${path}`, { headers: STOREFRONT_HEADERS });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

/// The page language the storefront declares, such as "fr" from <html lang="fr">.
async function fetchStorefrontLocale() {
  try {
    const response = await fetch(`https://${storeHost}/`, { headers: STOREFRONT_HEADERS });
    if (!response.ok) {
      return null;
    }
    const match = (await response.text()).match(/<html[^>]*\slang="([A-Za-z-]+)"/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

/// Shop details /products.json lacks. Each is best effort: a field that can't be read is left out
/// rather than guessed. /meta.json gives the shop currency; /cart.js the currency a visitor pays in.
async function fetchStoreDetails() {
  const [meta, cart, locale] = await Promise.all([
    fetchJsonOrNull("/meta.json"),
    fetchJsonOrNull("/cart.js"),
    fetchStorefrontLocale(),
  ]);
  const currency = meta?.currency ?? cart?.currency ?? null;

  return {
    ...(meta?.name ? { storeName: meta.name } : {}),
    ...(meta?.myshopify_domain ? { myshopifyDomain: meta.myshopify_domain } : {}),
    ...(currency ? { currency } : {}),
    ...(locale ? { locale } : {}),
  };
}

async function main() {
  const products = [];
  let lastPageWasFull = false;

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const pageProducts = await fetchPage(page);
    products.push(...pageProducts);
    lastPageWasFull = pageProducts.length === PAGE_SIZE;
    if (!lastPageWasFull) {
      break;
    }
  }

  const storeDetails = await fetchStoreDetails();
  const catalog = {
    store: storeHost,
    ...storeDetails,
    fetchedAt: new Date().toISOString(),
    productCount: products.length,
    ...(lastPageWasFull
      ? { notice: `Only the first ${MAX_PAGES * PAGE_SIZE} products were read; the store has more.` }
      : {}),
    products: products.map(toCompactProduct),
  };

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(catalog, null, 2));
  console.log(`${catalog.productCount} products from ${storeHost} written to ${outputPath}`);
  console.log(
    `Store: ${catalog.storeName ?? "name unknown"}, ${catalog.myshopifyDomain ?? "myshopify domain unknown"}, ` +
      `currency ${catalog.currency ?? "unknown"}, language ${catalog.locale ?? "unknown"}`,
  );
  if (catalog.notice) {
    console.log(catalog.notice);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
