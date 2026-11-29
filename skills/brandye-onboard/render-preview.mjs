#!/usr/bin/env node
// Turns draft.json and catalog.json into a one-page preview of the draft, laid out the way shoppers
// would meet it, with real product images and prices. Brandye's own quiz widget isn't loaded here:
// it's a picture of the draft, and the page says so.
// Usage: node render-preview.mjs <draft.json> <catalog.json> <output.html>

import { readFile, writeFile } from "node:fs/promises";

const BRANDYE_ICON_URL = "https://raw.githubusercontent.com/brandye-fr/.github/main/profile/brandye-icon.png";
const INSTALL_URL =
  "https://apps.shopify.com/brandye-quiz-ai-recommendation?utm_source=brandye-mcp-skill&utm_medium=agent&utm_content=onboard";
const ORG_PROFILE_ASSETS_URL = "https://raw.githubusercontent.com/brandye-fr/.github/main/profile";
const APP_STORE_BADGE_URL = `${ORG_PROFILE_ASSETS_URL}/shopify-app-store-badge.svg`;
const BUILT_FOR_SHOPIFY_BADGE_LIGHT_URL = `${ORG_PROFILE_ASSETS_URL}/built-for-shopify-light.svg`;
const BUILT_FOR_SHOPIFY_BADGE_DARK_URL = `${ORG_PROFILE_ASSETS_URL}/built-for-shopify-dark.svg`;
// The App Store rating as shown on the listing. Update it when the listing changes: a stale rating is
// a false claim.
const APP_STORE_RATING = "5.0";
const UI_LOCALE = "en";

const PLACEMENT_DESCRIPTIONS = Object.freeze({
  widget: "from a floating button on your store",
  embedded: "in a block on one of your pages",
  "full-page": "on its own page",
});

const PAGE_TYPE_NAMES = Object.freeze({
  home: "the home page",
  product: "product pages",
  collection: "collection pages",
  search: "search results",
  cart: "the cart",
  blog: "blog posts",
  page: "other pages (About, Contact, policies)",
});

const DEVICE_DESCRIPTIONS = Object.freeze({
  all: "on every device",
  desktop: "on computers only",
  mobile: "on phones and tablets only",
});

const [, , draftPath, catalogPath, outputPath] = process.argv;

if (!draftPath || !outputPath) {
  console.error("Usage: node render-preview.mjs <draft.json> <catalog.json> <output.html>");
  process.exit(1);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return null;
  }
}

function joinAsList(items) {
  return new Intl.ListFormat(UI_LOCALE, { style: "long", type: "conjunction" }).format(items);
}

/// Formats in the store's currency and language when the catalog found them; otherwise the bare
/// number, since a guessed currency would be wrong for some stores.
function createPriceFormatter(currency, locale) {
  if (!currency) {
    return (amount) => String(amount);
  }
  try {
    const formatter = new Intl.NumberFormat(locale ?? UI_LOCALE, { style: "currency", currency });
    return (amount) => formatter.format(amount);
  } catch {
    return (amount) => String(amount);
  }
}

function describePrice(product, formatPrice) {
  if (product.priceMin === null || product.priceMin === undefined) {
    return "";
  }
  return product.priceMin === product.priceMax
    ? formatPrice(product.priceMin)
    : `${formatPrice(product.priceMin)} – ${formatPrice(product.priceMax)}`;
}

function renderProductImage(product, className) {
  return product.imageUrl
    ? `<img class="${className}" src="${escapeHtml(product.imageUrl)}" alt="" loading="lazy">`
    : `<div class="${className} placeholder"></div>`;
}

function renderResultCard(product, handle, formatPrice) {
  if (!product) {
    return `<div class="result missing">${escapeHtml(handle)} isn't in the catalog</div>`;
  }
  return `<div class="result">
    ${renderProductImage(product, "result-image")}
    <p class="result-title">${escapeHtml(product.title)}</p>
    <p class="price">${escapeHtml(describePrice(product, formatPrice))}</p>
    <a class="button secondary" href="${escapeHtml(product.url)}" target="_blank" rel="noopener">View product</a>
  </div>`;
}

function renderProgress(step, totalSteps, label) {
  const percent = Math.round((step / totalSteps) * 100);
  return `<div class="progress-row"><span>${escapeHtml(label)}</span>
    <div class="progress" aria-hidden="true"><div style="width:${percent}%"></div></div></div>`;
}

function renderQuestionCard(question, index, totalSteps) {
  const options = question.options ?? [];
  const answers =
    question.type === "textfield" || options.length === 0
      ? `<div class="text-answer">The shopper types their answer</div>`
      : `<div class="options">${options
          .map((option) => `<span class="option">${escapeHtml(option.label)}</span>`)
          .join("")}</div>`;
  const hint = question.type === "checkbox" ? `<p class="hint">Pick as many as you like</p>` : "";
  const optional = question.isRequired ? "" : `<span class="tag">Optional</span>`;

  return `<div class="card">
    ${renderProgress(index + 1, totalSteps, `Question ${index + 1} of ${totalSteps - 1}`)}
    <h3>${escapeHtml(question.label)} ${optional}</h3>
    ${hint}${answers}
  </div>`;
}

function renderQuiz(quiz, productsByHandle, formatPrice) {
  const questions = quiz.create_quiz?.questions ?? [];
  const totalSteps = questions.length + 1;
  const placement = PLACEMENT_DESCRIPTIONS[quiz.placementType];
  const placementLine = placement ? `Shoppers open it ${placement}.` : "Where shoppers meet it isn't chosen yet.";
  const results = (quiz.exampleResults ?? [])
    .map((handle) => renderResultCard(productsByHandle.get(handle), handle, formatPrice))
    .join("");
  const resultsCard = results
    ? `<div class="card">
        ${renderProgress(totalSteps, totalSteps, "Results")}
        <h3>Your matches</h3>
        <p class="hint">Examples: the real quiz picks products from each shopper's answers.</p>
        <div class="results">${results}</div>
      </div>`
    : "";

  return `<section>
    <h2>${escapeHtml(quiz.create_quiz?.internalTitle ?? "Your quiz")}</h2>
    <p class="lead">${escapeHtml(placementLine)}</p>
    ${questions.map((question, index) => renderQuestionCard(question, index, totalSteps)).join("")}
    ${resultsCard}
  </section>`;
}

function renderProductQuestions(entries, productsByHandle, formatPrice) {
  const blocks = entries
    .map((entry) => {
      const product = productsByHandle.get(entry.handle);
      const productRow = product
        ? `<div class="product-row">${renderProductImage(product, "thumb")}<div>
            <p class="result-title">${escapeHtml(product.title)}</p>
            <p class="price">${escapeHtml(describePrice(product, formatPrice))}</p></div></div>`
        : `<p class="missing">${escapeHtml(entry.handle)} isn't in the catalog</p>`;
      const prompts = (entry.questions ?? [])
        .map((question) => `<span class="prompt">${escapeHtml(question)}</span>`)
        .join("");
      return `<div class="card">${productRow}<div class="prompts">${prompts}</div></div>`;
    })
    .join("");

  return `<section>
    <h2>Product questions</h2>
    <p class="lead">Shoppers tap one on the product page to open a chat about that product.</p>
    ${blocks}
  </section>`;
}

function renderShoppingAssistant(settings) {
  if (!settings?.enabled) {
    return "";
  }
  const pages = (settings.pageTypes ?? []).map((pageType) => PAGE_TYPE_NAMES[pageType] ?? pageType);
  const where = pages.length ? `on ${joinAsList(pages)}` : "";
  const devices = DEVICE_DESCRIPTIONS[settings.devices] ?? "";
  const line = [where, devices].filter(Boolean).join(", ");

  return `<section>
    <h2>AI Shopping Assistant</h2>
    <div class="card"><p>A chat bar shoppers can ask anything${line ? `, ${escapeHtml(line)}` : ""}.</p></div>
  </section>`;
}

function renderAssistantKnowledge(draft) {
  const cards = [
    draft.knowledgeBase ? ["What it will know", draft.knowledgeBase] : null,
    draft.toneOfVoice ? ["How it will sound", draft.toneOfVoice] : null,
  ].filter(Boolean);
  if (!cards.length) {
    return "";
  }
  return `<section class="pair">${cards
    .map(([title, text]) => `<div class="card"><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></div>`)
    .join("")}</section>`;
}

async function main() {
  const draft = await readJson(draftPath);
  if (!draft) {
    throw new Error(`Couldn't read ${draftPath}.`);
  }
  const catalog = (catalogPath && (await readJson(catalogPath))) ?? { products: [] };
  const productsByHandle = new Map(catalog.products.map((product) => [product.handle, product]));
  const formatPrice = createPriceFormatter(catalog.currency, catalog.locale);
  const storeName = catalog.storeName ?? draft.store ?? catalog.store ?? "your store";

  const sections = [
    draft.quiz ? renderQuiz(draft.quiz, productsByHandle, formatPrice) : "",
    draft.productQuestions?.length ? renderProductQuestions(draft.productQuestions, productsByHandle, formatPrice) : "",
    renderShoppingAssistant(draft.shoppingAssistant),
    renderAssistantKnowledge(draft),
  ].join("");

  const html = `<!doctype html><html lang="${UI_LOCALE}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Brandye preview · ${escapeHtml(storeName)}</title>
<style>
:root{color-scheme:light dark;--bg:#f6f6f5;--surface:#fff;--fg:#1a1a1a;--muted:#6b6b6b;--line:#e2e2e0;--accent:#1a1a1a;--on-accent:#fff;--notice:#eef3fb;--notice-fg:#1d4a7a}
@media (prefers-color-scheme:dark){:root{--bg:#121212;--surface:#1d1d1d;--fg:#ededed;--muted:#a3a3a3;--line:#333;--accent:#f2f2f2;--on-accent:#141414;--notice:#16263a;--notice-fg:#a9c8ec}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:760px;margin:0 auto;padding:24px 16px 48px}
header{display:flex;align-items:center;gap:12px;margin:0 0 16px}
header img{width:40px;height:40px;border-radius:10px}
header p{margin:0;line-height:1.25}.brand{font-weight:600;font-size:18px}.for{color:var(--muted);font-size:14px}
.notice{background:var(--notice);color:var(--notice-fg);border-radius:10px;padding:10px 14px;font-size:14px;margin:0 0 8px}
h2{font-size:20px;margin:32px 0 4px}h3{font-size:17px;margin:6px 0 12px}
.lead{color:var(--muted);margin:0 0 14px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;margin:0 0 12px}
.card p{margin:0}
.progress-row{display:flex;align-items:center;gap:12px;font-size:13px;color:var(--muted)}
.progress{flex:1;height:4px;border-radius:2px;background:var(--line);overflow:hidden}
.progress div{height:100%;background:var(--accent)}
.options{display:grid;grid-template-columns:1fr;gap:8px}
.option{display:block;border:1px solid var(--line);border-radius:10px;padding:11px 14px;text-align:center;background:var(--bg)}
.text-answer{border:1px solid var(--line);border-radius:10px;padding:11px 14px;color:var(--muted)}
.hint{color:var(--muted);font-size:14px;margin:-6px 0 12px!important}
.tag{font-size:12px;font-weight:400;color:var(--muted);border:1px solid var(--line);border-radius:6px;padding:1px 6px;vertical-align:middle}
.results{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media (min-width:560px){.options{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}.results{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}}
.result{display:flex;flex-direction:column;gap:4px}
.result-image{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:10px;background:var(--line);margin:0 0 6px}
.result-title{font-weight:600;font-size:15px;line-height:1.3}
.price{color:var(--muted);font-size:14px}
.result .button{margin-top:auto}
.product-row{display:flex;align-items:center;gap:12px;margin:0 0 12px}
.thumb{width:56px;height:56px;object-fit:cover;border-radius:8px;background:var(--line);flex:none}
.prompts{display:flex;flex-direction:column;gap:8px}
.prompt{border:1px solid var(--line);border-radius:999px;padding:8px 14px;font-size:15px;align-self:flex-start;background:var(--bg)}
.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:32px}
.pair .card{margin:0}.pair h3{margin:0 0 6px;font-size:15px}
.missing{color:var(--muted);font-size:14px}
.button{display:inline-block;text-align:center;text-decoration:none;border-radius:10px;padding:10px 16px;font-weight:600;font-size:15px}
.button.primary{background:var(--accent);color:var(--on-accent);padding:13px 24px;font-size:16px}
.button.secondary{border:1px solid var(--line);color:var(--fg);padding:8px 12px;font-size:14px}
.next{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:24px 16px;margin:40px 0 0;text-align:center}
.next h2{margin:0 0 8px}.next p{color:var(--muted);margin:14px auto 0;max-width:460px;font-size:15px}
.trust{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px 20px;margin:24px 0 0;padding:20px 0 0;border-top:1px solid var(--line)}
.trust a,.trust picture{display:block;line-height:0}
.trust .app-store{height:40px;width:auto}.trust .bfs{height:30px;width:auto}
.rating{flex-basis:100%;margin:0!important;font-size:14px;color:var(--muted)}
.stars{color:#e8a317;letter-spacing:2px;font-size:16px;margin-right:6px}
</style></head><body><main>
<header><img src="${BRANDYE_ICON_URL}" alt="Brandye">
  <div><p class="brand">Brandye</p><p class="for">Your setup for ${escapeHtml(storeName)}</p></div></header>
<p class="notice">This is a preview of your draft, not the live quiz. Nothing is saved to your store yet.</p>
${sections}
<section class="next">
  <h2>Ready to put it on your store?</h2>
  <a class="button primary" href="${escapeHtml(INSTALL_URL)}" target="_blank" rel="noopener">Install Brandye</a>
  <p>Once it's installed, go back to your agent to finish.</p>
  <div class="trust">
    <a href="${escapeHtml(INSTALL_URL)}" target="_blank" rel="noopener"><img class="app-store" src="${APP_STORE_BADGE_URL}" alt="Available on the Shopify App Store"></a>
    <picture><source media="(prefers-color-scheme: dark)" srcset="${BUILT_FOR_SHOPIFY_BADGE_DARK_URL}"><img class="bfs" src="${BUILT_FOR_SHOPIFY_BADGE_LIGHT_URL}" alt="Built for Shopify"></picture>
    <p class="rating"><span class="stars" aria-hidden="true">★★★★★</span>${APP_STORE_RATING} on the Shopify App Store</p>
  </div>
</section>
</main></body></html>`;

  await writeFile(outputPath, html);
  console.log(`Preview written to ${outputPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
