#!/usr/bin/env node
// `npx brandye`: asks for your Shopify store, then prints how to connect an AI agent to Brandye MCP.
// It only prints text: no network requests, no files written, no telemetry.

import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";

const MCP_SERVER_URL = "https://app.brandye.com/mcp";
const REPOSITORY = "brandye-fr/mcp";
const GUIDE_URL = `https://github.com/${REPOSITORY}`;
const HELP_URL = "https://help.brandye.com/getting-started/connect-brandye-mcp";
const APP_STORE_URL =
  "https://apps.shopify.com/brandye-quiz-ai-recommendation?utm_source=npm&utm_medium=cli&utm_content=npx-brandye";
const MYSHOPIFY_SUFFIX = ".myshopify.com";
const STORE_PLACEHOLDER = `your-store${MYSHOPIFY_SUFFIX}`;
const STORE_HANDLE_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const MAX_STORE_PROMPTS = 3;
const EXIT_CODE_INTERRUPTED = 130;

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

function invalidStoreMessage(input) {
  return `"${input}" isn't a Shopify store domain. Use your *.myshopify.com domain, e.g. my-store.myshopify.com.`;
}

/** Asks for the store until it's valid; an empty answer, or too many invalid ones, leaves it out. */
async function askForStore() {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  prompt.on("SIGINT", () => {
    prompt.close();
    process.exit(EXIT_CODE_INTERRUPTED);
  });
  try {
    for (let attempt = 1; attempt <= MAX_STORE_PROMPTS; attempt += 1) {
      const answer = (await prompt.question("Your Shopify store (e.g. my-store.myshopify.com, Enter to skip): ")).trim();
      if (!answer) return null;
      const store = toMyshopifyDomain(answer);
      if (store) return store;
      console.log(invalidStoreMessage(answer));
    }
    return null;
  } finally {
    prompt.close();
  }
}

function printUsage() {
  console.log(`Usage: npx brandye [store]

Asks for your Shopify store, then prints how to connect your AI agent to Brandye MCP.
Pass the store to skip the question, e.g. npx brandye my-store.myshopify.com.`);
}

function printSetup(store) {
  const serverUrl = `${MCP_SERVER_URL}?shop=${store ?? STORE_PLACEHOLDER}`;
  console.log(`
Brandye: AI product quizzes, shopping assistant and product Q&A for Shopify.

Your Brandye MCP server URL:
  ${serverUrl}
${store ? "" : "  (replace your-store with your store, or run `npx brandye my-store`)\n"}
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

async function main(args) {
  const [firstArg] = args;
  if (firstArg === "--help" || firstArg === "-h") return printUsage();
  if (firstArg === "--version" || firstArg === "-v") return console.log(readVersion());

  if (firstArg) {
    const store = toMyshopifyDomain(firstArg);
    if (!store) {
      console.error(invalidStoreMessage(firstArg));
      process.exitCode = 1;
      return;
    }
    return printSetup(store);
  }

  // Agents and scripts often run commands without a terminal to answer in: don't wait for an answer there.
  const canAsk = process.stdin.isTTY && process.stdout.isTTY;
  printSetup(canAsk ? await askForStore() : null);
}

await main(process.argv.slice(2));
