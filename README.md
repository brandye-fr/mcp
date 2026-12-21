<div align="center">
  <img src="https://raw.githubusercontent.com/brandye-fr/.github/main/profile/brandye-icon.png" alt="Brandye" width="80" />

  <h1>Brandye MCP</h1>

  <p>Run <a href="https://brandye.com">Brandye</a>, the AI product quiz, shopping assistant and Review Agent for Shopify, from Claude, ChatGPT or any AI agent.</p>
</div>

## Get started

<details>
<summary><strong>Claude Code</strong></summary>

```sh
claude plugin marketplace add brandye-fr/mcp
claude plugin install brandye@brandye
```

Then ask Claude:

```text
Set up Brandye on my Shopify store
```

</details>

<details>
<summary><strong>Codex</strong></summary>

```sh
codex plugin marketplace add brandye-fr/mcp
codex plugin add brandye@brandye
```

Then ask Codex:

```text
Set up Brandye on my Shopify store
```

</details>

<details>
<summary><strong>Claude, ChatGPT, Perplexity</strong></summary>

Add Brandye with this URL, then enter your store's `*.myshopify.com` domain when Brandye asks ([steps for each tool](https://help.brandye.com/getting-started/connect-brandye-mcp)):

```text
https://app.brandye.com/mcp
```

</details>

<details>
<summary><strong>Cursor, VS Code</strong></summary>

Add Brandye MCP in one click:

**Cursor**

[<img src="https://cursor.com/deeplink/mcp-install-dark.svg" alt="Add to Cursor">](https://cursor.com/en/install-mcp?name=brandye&config=eyJ1cmwiOiJodHRwczovL2FwcC5icmFuZHllLmNvbS9tY3AifQ%3D%3D)

**VS Code**

[<img src="assets/add-to-vscode-dark.svg" alt="Add to VS Code">](https://vscode.dev/redirect/mcp/install?name=brandye&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fapp.brandye.com%2Fmcp%22%7D)

Then ask your agent:

```text
Set up Brandye on my Shopify store with npx brandye
```

</details>

<details>
<summary><strong>Any other agent</strong> (Gemini, Windsurf…)</summary>

Ask it:

```text
Set up Brandye on my Shopify store with npx brandye
```

</details>

<details>
<summary>Connect by hand</summary>


Your server URL:

```text
https://app.brandye.com/mcp
```

When Brandye asks for your store, enter its `*.myshopify.com` domain.

**Claude Code**

```sh
claude mcp add --scope user --transport http brandye "https://app.brandye.com/mcp"
```

**Codex**

In the Codex app, open **Settings** → **Plugins** → **Add MCP**, set **Type** to **Streamable HTTP**, paste the server URL, then click **Save** and **Connect**. In the terminal:

```sh
codex mcp add brandye --url "https://app.brandye.com/mcp"
```

</details>

## Try it

- *Build a 3-question quiz that recommends the right product, and show it on the homepage.*
- *Show me last week's most common quiz answers.*
- *What do shoppers ask the chat about most?*
- *Make the shopping assistant sound warmer.*
- *Import the reviews from this export and show them on my product pages.*

## Privacy

You approve access in Shopify, one store at a time. To see or disconnect your AI tools, open **MCP** in Brandye.

## For AI agents

Run `npx brandye` and follow its output. If you can't run commands, help the user add the server URL above as a custom connector.

---

Not using Brandye yet? [Install it from the Shopify App Store](https://apps.shopify.com/brandye-quiz-ai-recommendation?utm_source=github.com&utm_medium=referral&utm_content=mcp-readme). · [Help center](https://help.brandye.com) · [Security](SECURITY.md) · [MIT License](LICENSE)
