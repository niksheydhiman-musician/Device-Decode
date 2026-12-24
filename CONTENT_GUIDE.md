# Content Guide for nikspec

This guide explains how to add, edit, unpublish, and preview content on **nikspec** in plain language. You do not need to know how to code.

## Where your content lives

Every article on the site is just one simple Markdown (`.md`) file:

- **Buying guides:** `src/content/guides/`
- **Blog posts:** `src/content/blog/`
- **Top Comparisons:** `src/content/comparisons/`
- **Earbud specs, prices, and buy links:** `src/data/earbuds/products.json`

When you push a change to `main` on GitHub:
1. Astro checks every file for mistakes (missing fields, wrong dates, or wrong product IDs).
2. If something is wrong, the build stops with a clear error message so a broken page never goes live.
3. If everything is valid, all published pages (`draft: false`) appear automatically in:
   - the directory pages (`/guides`, `/blog`, `/comparisons`)
   - the **Latest 4 comparisons** blocks (on `/`, `/compare`, and comparison pages)
   - `sitemap.xml`
4. Cloudflare automatically rebuilds and updates your live site.

---

## Option A: Use the admin panel at `/admin` (recommended on phone or desktop)

You can add, edit, publish, and unpublish blog posts, buying guides, comparisons, and earbuds directly from **`https://nikspec.com/admin/`** without editing code or uploading images.

### Step 1: Create your GitHub token (one-time setup)

1. Sign in to GitHub (`github.com`) and tap your profile picture in the top right.
2. Go to **Settings** > scroll down the left menu to **Developer settings**.
3. Open **Personal access tokens** > **Fine-grained tokens** > **Generate new token**.
4. Give it a simple name like `nikspec-admin` and pick an expiration (for example 90 days or 1 year).
5. Under **Repository access**, choose **Only select repositories** and pick **`niksheydhiman-musician/Device-Decode`**.
6. Under **Permissions** > **Repository permissions**, find **Contents** and set it to **Read and write**. Leave everything else as **No access**.
7. Scroll down, tap **Generate token**, and **copy the token immediately** (GitHub only shows it once). Keep it private like a password.

### Step 2: Sign in at `/admin`

1. Open **`https://nikspec.com/admin/`** in your browser.
2. Tap **Sign In with Token** (or **Use Personal Access Token**).
3. Paste the token you copied and sign in. Your browser remembers it on that device so you do not have to paste it every time.

### Step 3: Add, edit, publish, and unpublish

- **Add a new post, guide, comparison, or earbud:** pick the collection in the sidebar (**Buying Guides**, **Blog**, **Top Comparisons**, or **Earbuds**), tap **New**, fill in the fields, and tap **Save**.
- **Edit an existing item:** open the item, update the text, price, or specs, and tap **Save**.
- **Publish a draft:** turn **Draft** **off** (`false`) and tap **Save**. Cloudflare automatically rebuilds and puts it live in about a minute.
- **Unpublish a live page:** turn **Draft** **on** (`true`) and tap **Save**. Nothing is deleted, so you can publish it again anytime.
- **Automatic images:** you never need to upload images. Every time you save and Cloudflare rebuilds, `nikspec` automatically generates fresh `1200x630` PNG images using the site colours, fonts, logo, and your latest title, category, specs, or product names.
- **Reminder for new earbuds:** after adding a new earbud in **Earbuds**, ask me if you want its ID added to the product dropdown menus inside **Buying Guides**, **Blog**, and **Top Comparisons** (or type its ID directly).

*(If your token ever expires, just create a new one using Step 1 and sign in again.)*

---

## Option B: Ask Antigravity

Just tell me what you want in plain words. Examples:

- *"Publish the comparison `motorola-moto-buds-2-vs-redmi-buds-6`."*
- *"Write a new draft comparison between Apple AirPods Pro 3 and Samsung Galaxy Buds4 Pro."*
- *"Update the price of OnePlus Buds 4 to ₹5,999 and check date to today."*
- *"Add this Amazon link to CMF Buds 2 Plus: https://..."*
- *"Unpublish the blog post `india-tws-trends-2026`."*
- *"Preview the site before pushing."*

I will edit the right file, run the validation and build checks, show you what changed, and push to `main` when you are happy.

---

## Option C: Edit on GitHub from your phone browser

You can manage the whole site from Chrome or Safari on your phone:

1. Open your GitHub repo (`niksheydhiman-musician/Device-Decode`) in your phone browser.
2. Tap into the folder you want:
   - `src/content/guides`
   - `src/content/blog`
   - `src/content/comparisons`
   - `src/data/earbuds` (for `products.json`)
3. **To edit an existing file:** tap the file, then tap the **pencil icon** (Edit this file).
4. **To add a new file:** tap **Add file** > **Create new file**. Name it using lowercase letters, numbers, and hyphens ending in `.md` (for example: `sony-wf-c710n-vs-nothing-ear-a.md`). That filename becomes the URL: `/comparisons/sony-wf-c710n-vs-nothing-ear-a`.
5. Make your edits (or paste one of the templates below).
6. Tap **Commit changes...**, write a short note like `Publish Motorola vs Redmi comparison`, leave **Commit directly to the main branch** selected, and tap **Commit changes**.
7. Cloudflare automatically rebuilds the site in about a minute.

### How to publish or unpublish (drafts)

Every guide, blog post, and comparison has one line at the top:

```yaml
draft: true
```

- `draft: true` keeps the page **hidden** (not built, not in lists, not in Latest 4, not in `sitemap.xml`).
- `draft: false` makes the page **live** on the site after you commit to `main`.

To **unpublish** any live page, change `draft: false` to `draft: true` and commit. Nothing gets deleted, so you can bring it back anytime.

### How to preview before going live

- **Easiest on a phone:** leave `draft: true` while writing, tap **Preview** inside GitHub's editor to check headings and spelling, or check the **Cloudflare Pages/Workers Preview URL** if you commit to a new branch instead of `main`.
- **Ask me:** tell me to *"preview this draft"* and I will build and inspect it on mobile and desktop (light and dark) and share screenshots before flipping `draft: false`.
- **On a computer:** run `npm run dev` to preview live locally, or `npm run build` followed by `npm run preview` to test the exact production build.

---

## Writing rules to remember

- Keep sentences short and conversational, like talking to a friend who knows gadgets.
- Do not use em dashes or en dashes. Use commas, periods, colons, or parentheses instead.
- Never guess a spec. Write `"Not disclosed"`.
- Label battery, ANC dB, and latency numbers as brand claims.
- Do not claim hands-on testing or invent user ratings.
- Always use `YYYY-MM-DD` for dates (for example `"2026-12-23"`).
- Make sure `updated` is the same as or later than `date`.
- For comparisons, the **BLUF** paragraph must agree with our balanced default winner. (When you push, the site computes the winner automatically from `products.json`.)

---

## Copy-paste templates

### 1. New Buying Guide (`src/content/guides/your-slug.md`)

```markdown
---
title: "Your guide title here"
description: "One short sentence summarizing what Indian buyers will learn from this guide."
date: "2026-12-23"
updated: "2026-12-23"
draft: true
category: "Buying Tips"
readingTime: "4 min read"
keyTakeaways:
  - "First quick takeaway in plain words."
  - "Second quick takeaway in plain words."
relatedProducts:
  - oneplus-buds-4
  - cmf-buds-2-plus
compareIds:
  - oneplus-buds-4
  - cmf-buds-2-plus
---

## First main heading

Write a short, friendly paragraph explaining the idea in plain language.

- Useful bullet point one
- Useful bullet point two

> **Quick tip:** One practical takeaway shoppers in India can check before buying.

## Second main heading

Add another clear section here.
```

*(Optional fields you can leave out if you do not need them: `category`, `readingTime`, `keyTakeaways`, `relatedProducts`, `compareIds`, `metaTitle`, `excerpt`.)*

---

### 2. New Blog Post (`src/content/blog/your-slug.md`)

```markdown
---
title: "Your blog post title"
description: "One clear summary sentence for search results and social previews."
date: "2026-12-23"
updated: "2026-12-23"
draft: true
category: "Market Notes"
readingTime: "3 min read"
keyTakeaways:
  - "Key point one."
  - "Key point two."
compareIds:
  - motorola-moto-buds-2
  - redmi-buds-6
---

## Opening point

Write short paragraphs that get straight to the answer.

## What this means for buyers

Share practical tips or observations backed by the specs on nikspec.
```

*(Optional fields: `category`, `readingTime`, `keyTakeaways`, `compareIds`, `metaTitle`, `excerpt`.)*

---

### 3. New Top Comparison (`src/content/comparisons/product-a-vs-product-b.md`)

```markdown
---
title: "Product A vs Product B"
description: "Plain-language comparison of Product A and Product B sold in India, covering price, ANC, battery claims, calls, and who should buy which."
date: "2026-12-23"
updated: "2026-12-23"
draft: true
products:
  - motorola-moto-buds-2
  - redmi-buds-6
bluf: "Write 2 to 4 plain sentences here. State which pair wins our balanced score, who it fits best, and when to pick the other pair instead."
useCases:
  - music
  - travel
  - calls
  - battery
whoShouldBuy:
  - productId: motorola-moto-buds-2
    reason: "Explain in 1 to 2 sentences who should pick this pair."
  - productId: redmi-buds-6
    reason: "Explain in 1 to 2 sentences who should pick the other pair."
faq:
  - question: "A real question Indian buyers ask about these two?"
    answer: "A short, honest answer based only on disclosed specs."
  - question: "A second helpful question?"
    answer: "Another clear, plain-language answer."
---

## Where these two split

Write short original paragraphs explaining the real trade-offs between these two earbuds. Do not copy-paste a template with swapped names, and do not claim hands-on testing.

## Everyday differences

Explain the practical gaps that matter day to day (comfort, app, codecs, IP rating, battery disclosure, or ecosystem locks).
```

*(Valid `useCases` values are: `calls`, `music`, `gym`, `gaming`, `travel`, `battery`. If you omit `useCases`, the site fills them automatically from the products.)*

---

## How to update product prices, specs, and buy links

All earbuds live in **`src/data/earbuds/products.json`**.

1. Open `src/data/earbuds/products.json` on GitHub and tap the pencil icon.
2. Search for the product `id` (for example `"oneplus-buds-4"`).
3. Update only the exact values you checked:
   - `"priceInr": 6499` (number only, no commas or ₹ sign)
   - `"priceDisplay": "₹6,499"` (what visitors see)
   - `"dateChecked": "2026-12-23"` (today's date in `YYYY-MM-DD`)
   - `"amazonUrl": ""` (paste full `https://...` URL, or keep `""` to hide the button)
   - `"flipkartUrl": ""` (paste full `https://...` URL, or keep `""` to hide the button)
4. Be careful to keep commas, quotes, and brackets intact in JSON.
5. Commit changes to `main`. Scores, product pages, `/compare`, `/comparisons`, and `"Prices checked on"` dates update automatically.

*(Tip: buy links never affect scores or winners, and buttons stay hidden whenever a URL field is empty.)*

---

## Common build errors and quick fixes

If a push fails to build on Cloudflare, check the error message:

- **`Unknown product ID "xyz"`:** Check the exact `"id"` spelling inside `src/data/earbuds/products.json`.
- **`Date "..." must use YYYY-MM-DD format`:** Change dates like `23-12-2026` or `Dec 23` to `"2026-12-23"`.
- **`"updated" cannot be earlier than "date"`:** Set `updated` equal to or newer than `date`.
- **`A comparison must include at least 2 product IDs` (or max 4):** Put 2, 3, or 4 unique product IDs under `products:`.
- **`Duplicate product IDs found`:** Make sure the same earbud is not listed twice.
- **`bluf must be 2 to 4 clear sentences`:** Make sure `bluf:` is present and explains who wins and why.
- **JSON syntax error in `products.json`:** Usually a missing comma or extra trailing comma. Undo or ask me to check it.
