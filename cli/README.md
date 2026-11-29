# brandye

Set up [Brandye](https://brandye.com) from your AI agent: AI product recommendation quizzes, an AI shopping assistant and AI answers on product pages for Shopify stores.

Ask your agent (Claude Code, Codex, Cursor…): *"Set up Brandye on my Shopify store with `npx brandye`"*, or run it yourself:

```sh
npx brandye
```

It installs Brandye's setup skill in the AI agents on your computer (Claude Code, Codex, Cursor and others), using Vercel's [`skills`](https://github.com/vercel-labs/skills) CLI. Then ask your agent: *"Set up Brandye on my Shopify store"*. It interviews you, drafts your setup from your store's catalog, and applies it through Brandye MCP once Brandye is installed.

To connect Brandye MCP by hand instead, for example in Claude, ChatGPT or Perplexity:

```sh
npx brandye --print my-store
```

It prints your Brandye MCP server URL and the steps for each tool.

Brandye's CLI sends no usage data, and turns off the `skills` CLI's anonymous usage data too.

The guide and the Brandye plugin are at [github.com/brandye-fr/mcp](https://github.com/brandye-fr/mcp).

## License

MIT
