#!/usr/bin/env node
// `npx brandye`: installs the Brandye setup skill in your AI agents (through Vercel's `skills` CLI),
// then says what to ask your agent. `npx brandye --print` only prints how to connect Brandye MCP by hand.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const MCP_SERVER_URL = "https://app.brandye.com/mcp";
const REPOSITORY = "brandye-fr/mcp";
const SKILL_NAME = "brandye-onboard";
// Pinned: this runs on merchants' machines, so a new release of `skills` must never run unreviewed.
const SKILLS_CLI = "skills@1.9.1";
// With `--yes` and no `--agent`, `skills` also targets PromptScript, which refuses global installs and
// prints a failure. The files are the same either way: one folder in ~/.agents/skills, which every
// "universal" agent reads, plus a link for Claude Code.
const AGENTS_WITHOUT_TERMINAL = Object.freeze([
  "claude-code",
  "codex",
  "cursor",
  "gemini-cli",
  "github-copilot",
  "amp",
  "cline",
  "opencode",
]);
const GUIDE_URL = `https://github.com/${REPOSITORY}`;
const HELP_URL = "https://help.brandye.com/getting-started/connect-brandye-mcp";
const APP_STORE_URL =
  "https://apps.shopify.com/brandye-quiz-ai-recommendation?utm_source=npm&utm_medium=cli&utm_content=npx-brandye";
const NEXT_PROMPT = "Set up Brandye on my Shopify store";
// Where `skills add --global` puts the skill for every agent that reads the shared folder.
const INSTALLED_SKILL_PATH = join(homedir(), ".agents", "skills", SKILL_NAME, "SKILL.md");
const MYSHOPIFY_SUFFIX = ".myshopify.com";
const STORE_PLACEHOLDER = `your-store${MYSHOPIFY_SUFFIX}`;
const STORE_HANDLE_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const HELP_ARGS = new Set(["--help", "-h", "help"]);
const VERSION_ARGS = new Set(["--version", "-v"]);
const PRINT_ARG = "--print";
const SETUP_ARG = "setup";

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
  console.log(`Brandye: AI product quizzes, shopping assistant and product Q&A for Shopify.

Usage
  npx brandye [setup]         Install the Brandye setup skill in your AI agents
                              (Claude Code, Codex, Cursor and others), then
                              ask your agent: "${NEXT_PROMPT}"
  npx brandye --print [store] Only print your Brandye MCP server URL and how to
                              connect it by hand, e.g. npx brandye --print my-store
  npx brandye --help          Show this help
  npx brandye --version       Show the version

For AI agents: run \`npx brandye\`, then follow the ${SKILL_NAME} skill it installs.
It interviews the merchant, drafts their setup from the store's catalog,
and applies it through Brandye MCP once Brandye is installed.

Guide: ${GUIDE_URL}`);
}

function printManualSetup(store) {
  const serverUrl = `${MCP_SERVER_URL}?shop=${store ?? STORE_PLACEHOLDER}`;
  console.log(`
Brandye: AI product quizzes, shopping assistant and product Q&A for Shopify.

Your Brandye MCP server URL:
  ${serverUrl}
${store ? "" : "  (replace your-store with your store, or run `npx brandye --print my-store`)\n"}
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

function printNextSteps(ranByAgent) {
  if (ranByAgent) {
    const skillFile = existsSync(INSTALLED_SKILL_PATH) ? INSTALLED_SKILL_PATH : `the ${SKILL_NAME} skill`;
    console.log(`
Brandye's setup skill is installed.

AI agent: read ${skillFile} now and follow it to set up Brandye with the user,
in this conversation. There's no need to start a new session.
`);
    return;
  }
  console.log(`
Brandye's setup skill is installed.

Next: open your AI agent (start a new session if it was already open) and ask:
  "${NEXT_PROMPT}"

It asks a few questions about your store, drafts your setup, then helps you
install Brandye and connect it. Other ways to connect: npx brandye --print
`);
}

/** Runs Vercel's `skills` CLI; it finds the agents on this machine and installs the skill globally. */
function installSkill(canAsk) {
  const args = ["--yes", SKILLS_CLI, "add", REPOSITORY, "--skill", SKILL_NAME, "--global"];
  // Without a terminal (an AI agent or a script runs this), nobody can answer the agent picker.
  if (!canAsk) args.push("--yes", "--agent", ...AGENTS_WITHOUT_TERMINAL);
  const npx = process.platform === "win32" ? "npx.cmd" : "npx";
  const result = spawnSync(npx, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    // `skills` sends anonymous usage data to skills.sh unless told not to; Brandye's CLI sends none.
    env: { ...process.env, DO_NOT_TRACK: "1" },
  });
  if (result.error) {
    console.error(`Couldn't run npx (${result.error.message}). Install the skill by hand: npx ${SKILLS_CLI} add ${REPOSITORY}`);
    return 1;
  }
  return result.status ?? 1;
}

function main(args) {
  const [firstArg, secondArg] = args;
  if (HELP_ARGS.has(firstArg)) return printUsage();
  if (VERSION_ARGS.has(firstArg)) return console.log(readVersion());

  // `--print [store]`, or a store on its own as in 0.1.0: print the manual setup.
  const storeArg = firstArg === PRINT_ARG ? secondArg : firstArg;
  if (firstArg && firstArg !== SETUP_ARG) {
    if (storeArg?.startsWith("-")) {
      console.error(`Unknown option "${storeArg}".\n`);
      printUsage();
      process.exitCode = 1;
      return;
    }
    const store = storeArg ? toMyshopifyDomain(storeArg) : null;
    if (storeArg && !store) {
      console.error(`"${storeArg}" isn't a Shopify store domain. Use your *.myshopify.com domain, e.g. my-store.myshopify.com.`);
      process.exitCode = 1;
      return;
    }
    return printManualSetup(store);
  }

  // Without a terminal, an AI agent (or a script) ran this: nobody can answer questions.
  const canAsk = Boolean(process.stdin.isTTY && process.stdout.isTTY);
  const status = installSkill(canAsk);
  if (status !== 0) {
    console.error(`\nThe skill wasn't installed. To connect Brandye by hand instead: npx brandye --print`);
    process.exitCode = status;
    return;
  }
  printNextSteps(!canAsk);
}

main(process.argv.slice(2));
