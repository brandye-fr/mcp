#!/usr/bin/env node
// `npx brandye [store]`: prints how to connect an AI agent to Brandye MCP.
// It only prints text: no network requests, no files written, no telemetry.

import { readFileSync } from "node:fs";

const MCP_SERVER_URL = "https://app.brandye.com/mcp";
const REPOSITORY = "brandye-fr/mcp";
const GUIDE_URL = `https://github.com/${REPOSITORY}`;
const HELP_URL = "https://help.brandye.com/getting-started/connect-brandye-mcp";
const APP_STORE_URL =
  "https://apps.shopify.com/brandye-quiz-ai-recommendation?utm_source=npm&utm_medium=cli&utm_content=npx-brandye";
const MYSHOPIFY_SUFFIX = ".myshopify.com";
const STORE_PLACEHOLDER = `your-store${MYSHOPIFY_SUFFIX}`;
const STORE_HANDLE_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

function readVersion() {
  const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  return packageJson.version;
}

/** "my-store", "my-store.myshopify.com" or "https://my-store.myshopify.com/" → "my-store.myshopify.com". */
function toMyshopifyDomain(input) {
  const domain = input.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const handle = domain.endsWith(MYSHOPIFY_SUFFIX) ? domain.slice(0, -MYSHOPIFY_SUFFIX.length) : domain;
  return STORE_HANDLE_PATTERN.test(handle) ? `${handle}${MYSHOPIFY_SUFFIX}` : null;
}

function printUsage() {
  console.log(`Usage: npx brandye [store]

Prints how to connect your AI agent to Brandye MCP.
[store] is your Shopify store, e.g. my-store or my-store.myshopify.com.`);
}

function printSetup(store) {
  const serverUrl = `${MCP_SERVER_URL}?shop=${store ?? STORE_PLACEHOLDER}`;
  console.log(`
Brandye: AI product quizzes, shopping assistant and product Q&A for Shopify.

Your Brandye MCP server URL:
  ${serverUrl}
${store ? "" : "  (run `npx brandye my-store` to fill in your store)\n"}
Claude Code: the Brandye plugin adds Brandye MCP and the setup skill
  claude plugin marketplace add ${REPOSITORY}
  claude plugin install brandye@brandye

Codex
  codex plugin marketplace add ${REPOSITORY}
  codex plugin add brandye@brandye

Claude, ChatGPT, Perplexity: add a custom connector with the server URL above.
  Steps: ${HELP_URL}

Not using Brandye yet? Install it from the Shopify App Store:
  ${APP_STORE_URL}

Guide and setup skill: ${GUIDE_URL}
`);
}

function main(args) {
  const [firstArg] = args;
  if (firstArg === "--help" || firstArg === "-h") return printUsage();
  if (firstArg === "--version" || firstArg === "-v") return console.log(readVersion());
  if (!firstArg) return printSetup(null);

  const store = toMyshopifyDomain(firstArg);
  if (!store) {
    console.error(`"${firstArg}" isn't a Shopify store domain. Use your *.myshopify.com domain, e.g. my-store.myshopify.com.`);
    process.exitCode = 1;
    return;
  }
  printSetup(store);
}

main(process.argv.slice(2));
