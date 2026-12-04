# Scoopora

**Happiness in Every Scoop.** Scoopora is a fictional Sri Lankan ice cream storefront and frontend portfolio project. Browse 36 desserts, build a custom ice cream, save favourites and complete a simulated checkout. The project demonstrates how a catalogue, customization builders, promotions, rewards and order history can share a consistent shopping flow in a client-rendered app.

![Scoopora homepage in Chrome with the strawberry and vanilla ice cream hero](docs/storefront.webp)

<details>
<summary>See the ice cream builder</summary>

![Scoopora builder showing a two-scoop waffle cone and the topping choices](docs/scoop-builder.webp)

</details>

## Brand identity

Fredoka headings, Poppins body text and an original scoop-and-cone mark. The palette pairs Strawberry Pink (#F7A8B8), Vanilla Cream (#FFF5E6), Pistachio Green (#B9D8A7), Blueberry Lavender (#D5C4F1) and Mango Yellow (#FFD477) with Chocolate Brown (#4A2C24). Prices use LKR.

## Local development

Use Node.js 24 LTS and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The Vite production build writes to `dist/`. The included Vercel rewrite supports direct loading of React Router URLs on Vercel.

## Storefront

Public storefront routes are `/`, `/menu`, `/product/:slug`, `/about` and `/contact`. Unknown paths and product slugs use the Scoopora recovery page.

- **Home** includes a dismissible seasonal announcement, sticky navigation, hero, highlights, dessert categories, popular flavours, a link to the builder, curated best sellers, seasonal collection, story, browsing steps, celebrations, FAQs, final menu link and footer.
- **Menu** combines case-insensitive search, category, flavour, min/max price, featured and seasonal filters. Sorting and filters use shareable URL parameters.
- **Product details** include representative photography, illustrative ingredients and allergens, LKR pricing and related items. Unknown slugs and routes have a custom 404 experience.
- **About** covers the fictional brand, flavour inspiration, values and illustrative preparation.
- **Contact** includes validation, a local success message and FAQs. No contact data is sent or stored.

## Interactive shopping

| Route | What you can do |
| --- | --- |
| `/build-your-own` | Choose a cone or cup, select 1–3 scoops across 12 flavours, and add up to five toppings, two sauces and three extras. Flavours may repeat. The layered SVG and itemized price update as you go. |
| `/wishlist` | Save and remove favourites from the menu or product pages and add available products to the cart. |
| `/cart` | Change quantities, edit a custom scoop, apply or remove a coupon, and estimate delivery. The navigation bag opens a keyboard-accessible drawer with shortcuts to cart and checkout. |
| `/checkout` | Validate contact details, choose simulated pickup or delivery, and acknowledge the demo. |
| `/order-confirmation/:orderId` | Review the simulated order ID, date, fulfilment, items and totals. The summary can be restored in the browser that placed the order. |

Each scoop costs LKR 250. Base and add-on prices appear beside the options. Identical products and identical custom configurations merge up to 20 items per cart line. Scoop order is part of the configuration, while add-on selection order is ignored. Pickup is free and delivery is LKR 350 before coupons. SCOOP10, SWEET15 and WELCOME20 discount the product subtotal by 10%, 15% and 20%, rounded to the nearest rupee. FREESHIP waives the delivery fee for delivery orders. Codes are case-insensitive and one applies per order.

## Discovery, gifting and rewards

| Route | What you can do |
| --- | --- |
| `/flavour-finder` | Answer six questions and see up to three available catalogue products, with reasons for each match. |
| `/mystery-scoop` | Set a budget range, scoop count, flavour exclusions and add-on preferences. Reveal a valid custom scoop, add it to the cart or open it in the builder. |
| `/flavour-of-the-day` | See the featured scoop and its current demo price. |
| `/rewards` | Review available points, lifetime tier and recent activity, or select an eligible reward. |
| `/gift-box-builder` | Configure 4, 6 or 9 tubs, packaging, an occasion, an optional preset greeting card and extras. Edit custom boxes from the cart. |
| `/party-orders` | Compare conceptual event packages, estimate costs for 1–100 guests and complete a local demo enquiry. |
| `/orders` | Search by ID, sort by date, filter by fulfilment, inspect a previous demo order, or review eligible items before reordering. |

**Flavour Finder.** The quiz first filters unavailable products and enforces the selected budget against catalogue prices. Matching dessert style scores 5, taste and ingredient 4 each, texture 3, and mood 2. Ties use lower catalogue price, then slug. Mystery Scoop uses the same ingredient options and pricing as the ice cream builder. It selects among valid combinations within both budget limits. Exclusions express preferences and carry no allergen assurance.

**Daily promotion.** Available scoop slugs are sorted and rotated by the device’s local calendar date. The discount is 15% per eligible unit, rounded to the nearest LKR. It takes precedence over percentage coupons and selected rewards while the eligible product is in the cart. The cart explains paused offers so they can apply again if eligibility returns. FREESHIP can waive delivery alongside the daily offer or a reward. Checkout rechecks its displayed quote before creating an order. The device date is user-editable and the promotion is unsuitable for production use.

**Scoop Rewards.** Each completed demo order earns one point per full LKR 100 of product spending after discounts, excluding delivery. Lifetime points determine membership at 0, 100, 250 and 500 points. Available points can redeem LKR 100, 250, 600 or 1,200 off for 50, 100, 200 or 350 points respectively. A single reward requires an eligible non-empty cart, sufficient points and an adequate subtotal. The same successful checkout records the order, awards points, spends any redeemed points and clears applied selections.

**Gifting, parties and reorder.** Gift prices comprise the box size, packaging, optional card and extras. Greeting text comes from occasion-specific presets. The gift preview is an original SVG illustration, and existing local photography is reused. Party estimates are guest count times the selected package rate, with package ranges shown as recommendations. Completing the form sends no message and creates no booking. Reorder validates items at current availability and prices, explains changes and asks for confirmation before adding items. It neither places a new order nor copies the old order’s discounts.

### State and privacy

`src/shopping.js` holds the rule data, reducer, checkout validation and storage normalization. `src/shopping-context.jsx` shares that state and shopping feedback across routes. `src/builder.jsx` renders the six-step builder and SVG preview, with cart, wishlist, checkout and confirmation in `src/shopping-pages.jsx`.

LocalStorage key `scoopora.shopping` uses schema version 2. It keeps `lines`, `wishlist`, `coupon` and up to 50 non-personal `orders`, and adds `reward` plus a `loyalty` object with available and lifetime balances, recent activity and settled order IDs. Version 1 data is validated and migrated on load. Only retained historical snapshots contribute migrated points, once per unique order. The lifetime balance and settlement IDs survive eviction of older order summaries.

Cart prices derive from the current catalogue and builder rules. Snapshots keep checkout prices and discounts. Invalid data is ignored. Unsupported storage versions are left untouched, and the storefront explains when changes are only in memory.

Tabs listen for storage changes and compare the persisted record before writing. A stale action is rejected when a newer record is detected, and the storefront asks the customer to review and retry. Checkout compares the exact cart and quote and uses a browser Web Lock where available. Simultaneous ordinary writes can still race because LocalStorage has no atomic compare-and-set. Browser storage is user-editable, local to one origin and profile, and unsuitable for real transactions or production loyalty accounting. Clearing browser data removes the records. Removing a builder option in a future release may make snapshots that reference it unreadable.

Checkout and party enquiry fields are held in their forms for validation. Names, emails, phone numbers, addresses, delivery instructions and optional enquiry messages are neither transmitted nor written to app storage. Gift cards store a preset selection index. There are no actual charges, orders, bookings, deliveries or pickup locations. The scoop and gift previews are original SVG illustrations.

Run `npm test` for the catalogue, shopping and persistence suites and `npm run build` for the production bundle.

## Stack and structure

React and JavaScript run on Vite with React Router, Tailwind CSS, Framer Motion, Lucide React, Fontsource and Vitest.

| Area | Implementation |
| --- | --- |
| Storefront and routing | `src/home.jsx`, `src/pages.jsx`, `src/main.jsx` and `src/route-shell.jsx` |
| Catalogue and commerce | `src/catalogue.js`, `src/shopping.js`, `src/shopping-context.jsx` and `src/shopping-storage.js` |
| Shared UI and checkout | `src/components.jsx`, `src/cart-drawer.jsx` and `src/shopping-pages.jsx` |
| Builders and engagement | `src/builder.jsx`, `src/discovery.jsx`, `src/celebrations.jsx` and `src/rewards-orders.jsx` |

Secondary screens load by route. Photos reserve space before decoding, and the hero has separate responsive sources. Scoop textures use reusable SVG patterns. The four local WOFF2 files retain the existing Fredoka and Poppins typography.

### Release build measurements

| Vite output | Before final polish | After final polish |
| --- | ---: | ---: |
| Entry JavaScript, minified | 496.20 kB | 419.07 kB |
| Entry JavaScript, gzip | 160.51 kB | 137.97 kB |
| CSS, minified | 38.73 kB | 39.48 kB |
| CSS, gzip | 9.96 kB | 10.09 kB |

These are production build sizes, rather than measurements of loading speed on a deployed site.

### Pre-deployment visual audit

Production-preview screenshots show the updated [homepage](docs/audit/homepage.jpg), [menu](docs/audit/menu.jpg), [product detail](docs/audit/product-detail.jpg), [ice cream builder](docs/audit/ice-cream-builder.jpg), [gift box builder](docs/audit/gift-box-builder.jpg), [cart](docs/audit/cart.jpg), and [checkout](docs/audit/checkout.jpg).

## Asset sources

The original editorial images and the 31 additional product photos in `public/images/` were generated for Scoopora with OpenAI ImageGen and stored as local WebP files. Each of the 36 catalogue products has its own illustrative photo matched to its flavour and serving style. Custom order thumbnails use the saved scoop or gift-box configuration. The SVG branding and the 1200 × 630 sharing card use the existing mark, fonts and hero photo. The README screenshots were captured from the local production build in Chrome. Fredoka and Poppins are supplied by Fontsource under the SIL Open Font License, with notices in the installed font packages. [Project license](LICENSE)

The new catalogue photos were generated with the built-in ImageGen tool. The prompts specified square, isolated catalogue photos with pastel studio backgrounds and realistic food textures. The sheets covered individual scoops and cones, sundaes and shakes, chocolate and rainbow cakes, and flavour-matched gift boxes. Separate prompts required freestanding scoops without cones and a strawberry sundae with visibly pink strawberry ice cream. Selected tiles were exported as 384 × 384 WebP files.

## Deployment preparation

Use the Vite preset, repository root `.`, Node.js 24.x, install command `npm ci`, build command `npm run build`, and output directory `dist`. No environment variables are required. The included `vercel.json` sets the install and build commands, output, SPA fallback, and `X-Robots-Tag` headers for browser-local routes. After deploying, verify a direct product URL and confirm the robots header on checkout and order pages. [Vercel Vite deployment documentation](https://vercel.com/docs/frameworks/frontend/vite)

Once the actual production URL is known, set the two share-image tags in `index.html` (`og:image` and `twitter:image`) to the absolute HTTPS URL ending in `/social-card.jpg`. Add an absolute homepage `og:url` and the real live-demo link in this README at that point. The shared HTML shell exposes default metadata to crawlers that do not execute JavaScript. Client-side titles and descriptions update by route, but per-route social previews and HTTP-level 404s would require prerendering or server routing.

## Demonstration limits and roadmap

Prices, recipes, availability and dietary information are illustrative. There are no physical stores, live orders or real payments.

1. **Foundation and Storefront** — editorial home, catalogue, product details, about, contact and 404.
2. **Interactive Shopping** — ice cream builder, cart, wishlist, checkout and discounts.
3. **Discovery and Rewards** — flavour finder, mystery scoop, flavour of the day, loyalty rewards, gift box builder, party orders and order history.
4. **Release Refinement** — final UI, accessibility, performance, testing and deployment.

The complete planned scope is in [PRD.md](PRD.md).
