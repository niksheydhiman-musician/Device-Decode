# devicedecode

Plain-language gadget comparison site for buyers in India. Earbuds are live first (26 current models across 4 INR budget bands), with a modular JSON structure ready for phones, watches, and other categories.

Built with **Astro** (`output: 'static'`), custom light/dark CSS, self-hosted fonts, original SVG illustrations, and zero client framework bloat.

## Folder structure

```
public/
  _headers           # Security & cache headers for Cloudflare Pages
  ads.txt            # Google AdSense template (commented out until approved)
  robots.txt         # Allows Googlebot, Mediapartners-Google, AdsBot-Google
  favicon.svg        # Mirrored-D earbuds icon
  logo-light.svg     # Light mode logo SVG
  logo-dark.svg      # Dark mode logo SVG
  og-default.svg     # Default Open Graph social preview
src/
  config/site.ts     # Site URL, Search Console tag, AdSense publisher ID & slots
  data/
    categories.json  # Modular category registry (earbuds live, phones/watches soon)
    earbuds/         # 26 researched India earbuds (one folder per category)
    guides/          # 8 original buying guides
    blog/            # 5 original blog posts
  lib/
    scoring.ts       # Transparent 8-factor formula (missing data = unknown, not 0)
    data.ts          # Modular loader + presets
    format.ts        # INR and date formatters
    types.ts         # TypeScript interfaces
  components/        # BrandLogo, HeroScene, CompareWidget, Verdict, AdSlot, etc.
  layouts/           # BaseLayout (SEO, OG, canonical, JSON-LD, theme toggle)
  pages/             # All routes + /sitemap.xml endpoint
```

## Run locally

```bash
npm install
npm run dev
```

Build static HTML into `dist/`:

```bash
npm run build
npm run preview
```

## Deploy to Cloudflare Workers (static assets, auto-deploy from GitHub)

This repo includes `wrangler.jsonc` configured for Cloudflare Workers static assets (`directory: "./dist"`, `not_found_handling: "404-page"`).

1. Push this repository to your GitHub account on the `main` branch.
2. Go to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and sign in.
3. Open **Workers & Pages** -> **Create** -> **Workers** -> **Import a repository** (Connect to Git).
4. Select your GitHub account and choose the `Device-Decode` repository.
5. Enter these build settings:
   - **Production branch**: `main`
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
6. Click **Save and Deploy**. Cloudflare builds your static HTML site into `./dist` and deploys it to Workers static assets.
7. From then on, every push to `main` automatically rebuilds and deploys the live site.

## Connect your custom domain

1. In Cloudflare, open your `device-decode` Worker and go to **Settings** -> **Domains & Routes**.
2. Click **Add** -> **Custom Domain** and type your domain (for example, `devicedecode.in`).
3. If your domain DNS is already on Cloudflare, Cloudflare adds the DNS record and free SSL automatically.
4. If your domain was bought elsewhere (GoDaddy, Namecheap, Hostinger, BigRock), add it to Cloudflare (free plan) and update nameservers at your registrar so Custom Domains can route and issue SSL automatically.
5. Update `site` in `astro.config.mjs` and `url` in `src/config/site.ts` (plus the `Sitemap:` line in `public/robots.txt`) if your final domain is different from `https://devicedecode.in`. Push to `main`.

## Google Search Console setup

1. Open [Google Search Console](https://search.google.com/search-console/) and add your domain property.
2. Choose the **HTML tag** verification method and copy the `content="..."` value.
3. Open `src/config/site.ts` and paste that string into `googleSiteVerification`.
4. Commit and push to `main`, wait for Cloudflare to deploy, then click **Verify** in Search Console.
5. Submit your sitemap URL: `https://your-domain/sitemap.xml`.

## Google AdSense setup (kept OFF by default)

Ads stay completely off until you are approved and turn them on yourself.

1. Once your site has traffic and policy pages live, apply at [Google AdSense](https://www.google.com/adsense/).
2. In `src/config/site.ts`:
   - Set `ads.enabled` to `true`
   - Paste your `ca-pub-XXXXXXXXXXXXXXXX` ID into `ads.publisherId`
   - Fill in your numeric ad slot IDs inside `ads.slots` (`inContentTop`, `inContentMid`, `sidebar`)
3. In `public/ads.txt`:
   - Uncomment line 3 and replace `pub-0000000000000000` with your real publisher ID.
4. Push to `main`. Reserved ad containers (`AdSlot.astro`) already use fixed minimum heights so ads will not cause layout jump (CLS), and they are kept away from buttons and the Verdict panel.

## Consent message for EEA, UK, and Switzerland

If you show AdSense ads to visitors in the European Economic Area (EEA), the UK, or Switzerland, Google requires a certified Consent Management Platform (CMP) using TCF v2.2:

1. In your AdSense dashboard, open **Privacy & messaging**.
2. Click **Create message** under **European regulations**.
3. Follow the wizard to configure your site name, privacy policy link (`/privacy-policy`), and button options (include a clear Consent and Manage options flow).
4. Publish the message. AdSense automatically serves this Google-certified consent banner alongside the standard `adsbygoogle.js` script.
5. If you choose a separate Google-certified CMP instead of AdSense's built-in message, paste its loader snippet into `ads.headSnippet` in `src/config/site.ts`.

## Adding a new category later (for example, Phones)

1. Create `src/data/phones/products.json` with your researched products.
2. Flip `phones.status` to `"active"` and add `href` / `compareHref` in `src/data/categories.json`.
3. Add a scoring helper and pages mirroring `src/pages/earbuds/`.
