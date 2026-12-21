---
name: brandye-onboard
description: Set up Brandye on a Shopify store from your AI agent. Interviews the merchant, drafts their quiz, product questions, AI Shopping Assistant or Review Agent from the store's public catalog and their reviews export, previews it, sends them to install Brandye, then applies the draft through Brandye MCP. Use when someone wants to try, install or set up Brandye.
license: MIT
---

# Set up Brandye on a Shopify store

You are helping a Shopify merchant set up Brandye: AI product recommendation quizzes, AI product
questions on product pages, an AI Shopping Assistant, and the Review Agent, which shows their customer
reviews on product pages with AI summaries and answers shoppers' questions from them. Talk to them in
the language they write in.

The flow has a hard line in the middle. **Before install, nothing can be saved to Brandye**: you
interview, draft locally and preview. **After install**, you connect Brandye MCP and apply the draft.
Never tell the merchant something is live before the MCP tools have confirmed it.

Ask **one question at a time** and wait for the answer. Keep questions short and plain. Build only
from what they said; ask rather than fill a gap with something plausible.

How each part of Brandye works is in the help center, which lists its pages at
https://help.brandye.com/llms.txt: read the page you need rather than guessing. Once Brandye MCP is
connected, its tools say how to call them and can search the same pages.

Keep everything for this session in a `brandye-onboarding/` folder in the current directory:
`catalog.json`, `draft.json`, `preview.html`. Tell the merchant they can delete it at the end.

## 1. The store

Before asking, look for stores you already know about:

- your own memory and the project's notes (CLAUDE.md, AGENTS.md, memory files);
- `dev_store_url` in a `shopify.app.toml` in the current folder.

Then ask once, as a choice, with the stores you found first and **always an "Other" option** where
they type a domain:

```text
Which store?
  1. your-store.myshopify.com      (from your notes)
  2. Other: type your store's domain
```

Read stores locally only; send nothing anywhere until they've picked one. A custom domain
(`shop.example.com`) is fine for the catalog; for the MCP you need the `*.myshopify.com` domain. The
catalog script records it as `myshopifyDomain`, which can differ from the store's name. If it's
missing, tell them at step 7 that Brandye's **MCP** page shows it.

Then fetch the public catalog. The scripts need Node.js 18 or later and nothing else; if `node` is
missing or older, say so and carry on without them:

```sh
node <this skill's folder>/fetch-catalog.mjs <store domain> brandye-onboarding/catalog.json
```

It reads `https://<store>/products.json`, which every Shopify store serves without a login, plus the
store's name, currency and language, used to format prices in the preview. If the
store is password-protected or the request fails, say so and carry on from what the merchant tells
you about their products: the draft will be thinner and the preview will have no product cards.

## 2. What to set up

Ask what they want shoppers to be able to do. One or more is fine; with more, start with the quiz.

1. **A quiz**: guided questions ending in a product recommendation. Best when choosing is hard: skin
   type, fit, ingredients, use case.
2. **Product questions**: prompts on a product page that open a chat about that product. Best when
   the same pre-purchase questions keep coming up: materials, sizing, compatibility, care.
3. **AI Shopping Assistant**: a chat bar or button on every page. Best when the catalogue is broad and shoppers
   arrive without knowing what they want. A store with fifteen products and an obvious structure gets
   little from it; say so.
4. **Review Agent**: their customer reviews on product pages, with an AI summary in each shopper's
   language and answers to shoppers' questions drawn from the reviews. Best when they already collect
   reviews, in another reviews app or a spreadsheet.

## 3. A few questions per choice

Look at the catalog first and never ask what it already answers (what they sell, product types,
price range).

**Quiz: at most 3 questions.**

1. What decision do shoppers get wrong, or ask about before buying? Without a good answer a quiz may
   be the wrong tool; say so.
2. What should it end with: one product, a routine, a size, a shortlist?
3. Where should shoppers meet it: a floating button on the store (`widget`), a block on a page
   (`embedded`), or its own page (`full-page`)?

Then draft 3 to 6 quiz questions yourself from their answers and the catalog: the two or three
things that really change the recommendation. A price question gets `goal: "budget"` with
`budgetMin`/`budgetMax` on its options. Don't add an email step unless they asked for one.

**Product questions: at most 5 questions.**

1. Which products first? Suggest 3 to 5 best sellers or flagship products from the catalog.
2. What do shoppers ask before buying: sizing, materials, care, compatibility, delivery?
3. What would a good salesperson in their shop know that isn't written on any product page? Write it
   in their words; it goes into the knowledge base the chat answers from.
4. How should the chat sound: friendly and casual, or more formal?
5. Anything it must never say or promise (discounts, delivery dates, medical claims)?

Skip any question the earlier answers already settled. Then draft 2 or 3 questions per product (3 at
most). A
good one opens a conversation about that product ("Will this suit oily skin?") rather than asking
something with a fixed answer.

**AI Shopping Assistant: at most 3 questions.** Which pages it shows on (by default every kind except
product pages and the cart), on which devices, and the tone and must-nots above if product questions
didn't already cover them.

**Review Agent: 1 question.** Where are their reviews today? Ask for the export file (most reviews
apps export a CSV) and read it locally. It holds their customers' names and emails: send it nowhere
but Brandye MCP, at step 8. Match each review to a product of `catalog.json` by handle, or by title
when the file has no handle; a review with no product is a review of the store.
Ask about the rows that match nothing rather than guess. A row with no review text, or text longer
than `add_reviews` accepts, can't be added: count it with those rows and tell the merchant. Reviews
are added as their customers wrote them: never invent, rewrite, cut or leave out a review to improve
the picture.

## 4. The draft

Write `brandye-onboarding/draft.json`. Each part is the input of the MCP tool that will apply it, so
nothing is translated later:

```json
{
  "store": "your-store.myshopify.com",
  "quiz": {
    "create_quiz": {
      "internalTitle": "Find your jacket",
      "questions": [
        {
          "label": "How do you like it to fit?",
          "goal": "general",
          "type": "radio",
          "isRequired": true,
          "options": [{ "label": "Close to the body" }, { "label": "Relaxed, room for a sweater" }]
        }
      ]
    },
    "placementType": "widget",
    "exampleResults": ["<handle from catalog.json>", "<handle>"]
  },
  "productQuestions": [{ "handle": "<handle from catalog.json>", "questions": ["…", "…"] }],
  "knowledgeBase": "What the merchant told you, in their words.",
  "toneOfVoice": "Their answer, in their words.",
  "shoppingAssistant": { "enabled": true, "devices": "…", "pageTypes": ["…"] },
  "reviews": { "file": "<path to their export>", "count": 240, "products": 31, "unmatchedRows": [12, 87] }
}
```

Leave out the parts they didn't choose. `goal` is `general`, `budget` or `lead-capture`; `type` is
`radio`, `checkbox` or `textfield` (free text, no options). Products are referenced by **handle** from
`catalog.json`. `exampleResults` are 2 or 3 products you'd expect the quiz to recommend; they're only
for the preview. The reviews stay in their file: the draft only says where it is, how many reviews
and products it covers, and the numbers of the rows it can't add (never their names or emails).

Show the merchant every quiz question with its options, and every product question, in writing.
Let them correct it before going on.

## 5. Preview

**Today:** build a summary page and open it:

```sh
node <this skill's folder>/render-preview.mjs brandye-onboarding/draft.json brandye-onboarding/catalog.json brandye-onboarding/preview.html
```

Then open `brandye-onboarding/preview.html` in their browser (`open` on macOS, `xdg-open` on Linux,
`start` on Windows). It lists the quiz questions and options, the example results with real product
images and prices, and the product questions per product. Tell them plainly that it's a summary of
the draft, not the real quiz: they can play the real quiz once it's in Brandye (step 8). The preview
doesn't show reviews: tell them how many you'll add, for how many products, and which rows you can't.
If reviews are the only part they chose, skip the page and just tell them.

## 6. Install Brandye

Ask them to install Brandye from the Shopify App Store, with this exact link (keep its tracking
parameters, they tell Brandye the install came from this skill):
https://apps.shopify.com/brandye-quiz-ai-recommendation?utm_source=brandye-mcp-skill&utm_medium=agent&utm_content=onboard

Tell them what to expect: Shopify asks them to approve the install, then Brandye asks them to pick a
plan (Free is one click). Ask them to tell you when that's done, and wait.

## 7. Connect Brandye MCP

Check whether a `brandye` MCP server is already connected. If the Brandye plugin is installed, it
already is: skip to the next paragraph. If not, add it, for example in Claude Code:

```sh
claude mcp add --scope user --transport http brandye "https://app.brandye.com/mcp"
```

In Codex: `codex mcp add brandye --url "https://app.brandye.com/mcp"`.
Other tools: https://help.brandye.com/getting-started/connect-brandye-mcp.

Before they connect, tell them Brandye will ask for their store, and give them their
`*.myshopify.com` domain (`myshopifyDomain` in `catalog.json`). They then approve access in their
Shopify admin. Some tools only load a new MCP server in a new session;
if the Brandye tools don't appear, say so, and tell them to restart and run this skill again: the
draft is saved, so it carries on from here.

## 8. Apply the draft

First check the store: Brandye MCP's server instructions name the store it's connected to. If it
isn't the draft's `store`, stop and say so: they must connect Brandye again with the right store.

Then read what's already there: `list_quizzes`, `list_product_questions`, `get_knowledge_base`,
`get_shopping_assistant_settings`. Build on it rather than duplicate it. Brandye writes the knowledge
base from their site after install: follow the `note` that `get_knowledge_base` returns with its
`state` before writing to it, and add to it rather than replace it. While it is still being written,
apply the other parts first and come back to it.

Then, for what they chose:

- **Quiz:** `create_quiz` with `quiz.create_quiz`, then `create_placement` with `placementType`.
  It's created switched off: ask before turning it on. If `create_placement` returned a
  `previewUrl`, open it in their browser as in step 5: it's the real quiz, playable now, before the
  theme step and while it's switched off. It lasts an hour; `list_quizzes` gives a fresh one.
- **Product questions:** knowledge first, since the chat answers from it: `update_knowledge_base`
  (add with `appendToContent`), and `add_knowledge_source` for their FAQ or care pages if they have
  some. Then `add_product_questions`, with each handle's `id` from `catalog.json` as `productId` and
  the questions as `question1` to `question3`. If a handle isn't in the catalog, find it with
  `list_products`.
- **Tone:** `get_tone_of_voice`, then `update_tone_of_voice`, mapping their answer onto its fields.
- **AI Shopping Assistant:** `update_shopping_assistant_settings`.
- **Review Agent:** if Brandye MCP lists no review tools, the Review Agent isn't on for this store
  yet: say so and skip it. Otherwise `add_reviews` in batches, each review with the handle's `id` from
  `catalog.json` as `productId` (null for a review of the store; `list_products` finds a handle the
  catalog lacks), the rating, text, title, author, email and date the file gives, the language it is
  written in (from its text when the file doesn't say), and the file's own id as `externalId`, or one
  built from the row (its product, date and author) when the file has none, so running it again
  updates rather than duplicates. Then write the translations it lists as missing with
  `update_review_translations`, and an AI summary for each product with enough reviews: see
  `list_review_summaries` and `update_review_summaries`.

If a tool rejects the input, fix the draft and retry; don't drop the part silently.

## 9. The theme step

Only the merchant can do this, and nothing is visible to shoppers until they do:

- **Quiz:** open the `themeSetupUrl` that `create_placement` returned.
- **Product questions:** add the **Product questions** block to their product template in the theme
  editor.
- **AI Shopping Assistant:** unless `appEmbed.enabledOnLiveTheme` is true in
  `get_shopping_assistant_settings`, open the live theme's `editorUrl` from that same answer and turn
  on the app embed.
- **Review Agent:** add the **Reviews** block to their product template in the theme editor, and to
  another page, such as the home page, for reviews of the store. It doesn't need the app embed.

## Finish

End with a short list: what you built, what is live, what waits on them (the theme step), and the one
thing to do first. Then remind them they can delete `brandye-onboarding/`.
