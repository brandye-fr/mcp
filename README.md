<div align="center">
  <img src="https://raw.githubusercontent.com/brandye-fr/.github/main/profile/brandye-icon.png" alt="Brandye" width="80" />

  <h1>Brandye MCP</h1>

  <p><strong>Run Brandye on your Shopify store from ChatGPT, Claude or any AI agent.</strong></p>
</div>

---

## What is Brandye MCP?

Brandye is a Shopify app for AI product recommendation quizzes, an AI shopping assistant and AI answers on product pages. **Brandye MCP** is its remote [Model Context Protocol](https://modelcontextprotocol.io) server. Connect it to your AI tool to build and edit quizzes, set up the shopping assistant, and read what shoppers answer and ask, in plain language.

Most of what you can do in the Brandye app, you can also do through Brandye MCP. Steps Shopify keeps for you, such as turning on the theme app embed or approving a charge, stay in Shopify.

## Set up Brandye from your agent

```sh
npx brandye
```

It installs Brandye's setup skill in the AI agents on your computer (Claude Code, Codex, Cursor and others). Then ask your agent: *"Set up Brandye on my Shopify store"*. It asks a few questions about your store, drafts a quiz or product questions from your catalog and shows you a preview. Then it walks you through installing Brandye and saves the setup to your store through Brandye MCP. It needs Node.js 18 or later.

`npx brandye --print my-store` prints your Brandye MCP server URL and how to connect it by hand instead.

## Or install the Brandye plugin

The plugin adds Brandye MCP and the setup skill to your agent in one step.

**Claude Code**

```sh
claude plugin marketplace add brandye-fr/mcp
claude plugin install brandye@brandye
```

**Codex**

```sh
codex plugin marketplace add brandye-fr/mcp
codex plugin add brandye@brandye
```

**Gemini CLI** (Brandye MCP only)

```sh
gemini extensions install https://github.com/brandye-fr/mcp
```

Brandye MCP asks for your store and for your approval in Shopify the first time your agent uses it. To add only the skill, without the plugin: `npx skills add brandye-fr/mcp`.

## Before you start

- Brandye is installed on your Shopify store: [install it from the Shopify App Store](https://apps.shopify.com/brandye-quiz-ai-recommendation?utm_source=github.com&utm_medium=referral&utm_content=mcp-readme-before-you-start). There's a free plan.
- Your AI tool supports remote MCP servers with OAuth.

## Server URL

```text
https://app.brandye.com/mcp?shop=your-store.myshopify.com
```

Replace `your-store.myshopify.com` with your store's domain. You sign in with Shopify and approve access for that store; no API key is involved.

## Connect your AI tool

**Claude Code**

```sh
claude mcp add --scope user --transport http brandye "https://app.brandye.com/mcp?shop=your-store.myshopify.com"
```

Then run `/mcp` in Claude Code, select **brandye** and approve access in Shopify.

**Codex**

```sh
codex mcp add brandye --url "https://app.brandye.com/mcp?shop=your-store.myshopify.com"
```

Approve access in Shopify when your browser opens, or run `codex mcp login brandye`.

**Claude, ChatGPT, Perplexity**

Add Brandye as a custom connector with the server URL above. The steps for each tool are in the help center: [Connect Brandye MCP to your AI tool](https://help.brandye.com/getting-started/connect-brandye-mcp).

## What your agent can do

| Area | Tools |
|---|---|
| **Quizzes** | `list_quizzes`, `get_quiz`, `create_quiz`, `update_quiz`, `delete_quiz`, `get_quiz_translations`, `update_quiz_translations` |
| **Where quizzes show** | `create_placement`, `update_placement_settings`, `update_placement_styles`, `update_placement_targeting`, `update_placement_results_page`, `update_placement_redirect_rules`, `delete_placement` |
| **Quiz results** | `list_submissions`, `get_submission`, `replay_submission`, `run_playground_submission`, `get_quiz_analytics` |
| **Shopping assistant** | `get_shopping_assistant_settings`, `update_shopping_assistant_settings`, `get_shopping_assistant_appearance`, `update_shopping_assistant_appearance`, `get_tone_of_voice`, `update_tone_of_voice` |
| **What the assistant knows** | `get_knowledge_base`, `update_knowledge_base`, `list_knowledge_sources`, `add_knowledge_source`, `remove_knowledge_source` |
| **Product questions** | `list_product_questions`, `add_product_questions`, `update_product_questions`, `remove_product_questions` |
| **Conversations and insights** | `list_chat_conversations`, `get_chat_transcript`, `export_chat_conversations`, `get_chat_analytics`, `get_conversations_map` |
| **Day-to-day** | `list_support_requests`, `mark_support_request_handled`, `list_back_in_stock_alerts`, `mark_back_in_stock_alerts`, `remove_back_in_stock_alerts` |
| **What your agent remembers** | `list_memories`, `get_memory_chain`, `create_memory`, `update_memory`, `invalidate_memory`, `delete_memory` |
| **Store** | `list_products`, `list_collections`, `list_markets` |
| **Help** | `search_help_center` |

Ready-made prompts: `onboard_me`, `quiz_analytics_report`, `quiz_improve_recommendations`, `chat_analytics_report`, `chat_improve_responses`.

## Try it

Paste one of these into your connected AI tool:

- *Build a 3-question quiz that recommends the right skincare product, and show it on the homepage.*
- *Show me the most common quiz answers from the last seven days.*
- *What do shoppers ask the chat about most, and which topics lead to orders?*
- *Make the shopping assistant answer in a warmer tone, and add our returns page to what it knows.*
- *Write the common questions and answers for my best-selling product.*

## Privacy and access

- You approve access in Shopify, for one store at a time.
- In Brandye, open **MCP** and look under **Connected tools** to see what each tool can read and change, and to disconnect it.
- Brandye MCP works on your store's Brandye data. It never needs your Shopify password.

## Links

- Website: [brandye.com](https://brandye.com)
- Help center: [help.brandye.com](https://help.brandye.com)
- Shopify App Store: [Brandye](https://apps.shopify.com/brandye-quiz-ai-recommendation?utm_source=github.com&utm_medium=referral&utm_content=mcp-readme-links)

## Security

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## License

The code and text in this repository are under the [MIT License](LICENSE). The Brandye name and logo, and the Shopify and Built for Shopify badges, belong to their owners and aren't covered by it.

<div align="center">
  <sub>Made in France 🇫🇷 by Brandye</sub>
</div>
