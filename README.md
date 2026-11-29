<div align="center">
  <img src="https://raw.githubusercontent.com/brandye-fr/.github/main/profile/brandye-icon.png" alt="Brandye" width="80" />

  <h1>Brandye MCP</h1>

  <p>Run <a href="https://brandye.com">Brandye</a>, the AI product quiz and shopping assistant for Shopify, from Claude, ChatGPT or any AI agent.</p>
</div>

## Get started

Ask your agent (Claude Code, Codex, Cursor…):

> Set up Brandye on my Shopify store with `npx brandye`

Or run `npx brandye` yourself, then ask your agent to set up Brandye.

**For AI agents:** run `npx brandye` and follow its output. If you can't run commands, help the user add the server URL below as a custom connector.

## Connect by hand

Your server URL, with your store:

```text
https://app.brandye.com/mcp?shop=your-store.myshopify.com
```

**Claude Code**

```sh
claude mcp add --scope user --transport http brandye "https://app.brandye.com/mcp?shop=your-store.myshopify.com"
```

**Codex**

```sh
codex mcp add brandye --url "https://app.brandye.com/mcp?shop=your-store.myshopify.com"
```

**Claude, ChatGPT, Perplexity:** add a custom connector with the server URL. [Steps for each tool](https://help.brandye.com/getting-started/connect-brandye-mcp).

You approve access in Shopify the first time. No API key.

<details>
<summary>Other ways to install</summary>

**Claude Code plugin** (Brandye MCP and the setup skill)

```sh
claude plugin marketplace add brandye-fr/mcp
claude plugin install brandye@brandye
```

**Codex plugin**

```sh
codex plugin marketplace add brandye-fr/mcp
codex plugin add brandye@brandye
```

**Gemini CLI**

```sh
gemini extensions install https://github.com/brandye-fr/mcp
```

**Setup skill only**

```sh
npx skills add brandye-fr/mcp
```

</details>

## Try it

- *Build a 3-question quiz that recommends the right product, and show it on the homepage.*
- *Show me last week's most common quiz answers.*
- *What do shoppers ask the chat about most?*
- *Make the shopping assistant sound warmer.*

## Privacy

You approve access in Shopify, one store at a time. To see or disconnect your AI tools, open **MCP** in Brandye.

---

Not using Brandye yet? [Install it from the Shopify App Store](https://apps.shopify.com/brandye-quiz-ai-recommendation?utm_source=github.com&utm_medium=referral&utm_content=mcp-readme). · [Help center](https://help.brandye.com) · [Security](SECURITY.md) · [MIT License](LICENSE)
