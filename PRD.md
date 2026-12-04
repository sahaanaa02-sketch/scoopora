# Scoopora product requirements

Scoopora is a fictional ice cream storefront for exploring polished, accessible e-commerce interactions. The audience is dessert browsers and portfolio reviewers. The brand uses playful editorial photography and typography, LKR pricing and clear demonstration language.

## Phase 1 — Foundation and Storefront

- Root-level React and Vite project with Tailwind CSS, Framer Motion, React Router, Lucide React and Vitest. Support direct production routes, browser navigation, keyboard use and reduced motion.
- Home includes the seasonal announcement, sticky navigation with search access, hero, brand highlights, six linked categories, six popular flavours, builder preview, curated best sellers, seasonal promotion, brand story, three browsing steps, celebrations, FAQ, closing menu CTA and footer.
- Catalogue contains 36 products across scoops (12), cones (6), sundaes (6), shakes (6), cakes (3) and gifts (3). Each product includes stable identifiers, flavour, category, integer LKR price, images and alt text, short and full descriptions, illustrative ingredients, dietary attributes, allergens, and featured, seasonal and availability flags.
- Menu combines search, category, flavour, price limits and featured or seasonal filters. Sort by featured status, name or price, and share filtered URLs. Show counts, reset controls and an empty state.
- Slug-based product pages provide breadcrumbs, details, allergens, related desserts and a menu link. Invalid product and route URLs show the branded 404.
- About covers Scoopora’s fictional story, flavour inspiration, process and values. Contact offers a validated local demo form, FAQs and fictional store context. There is no delivery or persistence of contact details.
- Acceptance includes testing the catalogue and form logic, building for production and checking layouts at 320, 375, 390, 768, 1024, 1440 and 1920 pixels. No real shop claims, payments, or inactive shopping controls.

## Phase 2 — Interactive Shopping

- `/build-your-own` provides six steps for the base, scoop count, flavours, toppings, sauces and extras, with a layered SVG and live price breakdown. Choose one base, one to three LKR 250 scoops from 12 flavours, up to five toppings, two sauces and three extras. Repeated flavours are supported.
- `/wishlist` stores unique product slugs and reflects changes on cards and details. `/cart` and the modal drawer support catalogue products and custom configurations. Identical lines merge up to 20 items, and custom lines can be edited in the builder.
- Cart and checkout support one trimmed, case-insensitive coupon. SCOOP10, SWEET15 and WELCOME20 apply a subtotal-only percentage rounded to integer LKR. FREESHIP waives the LKR 350 simulated delivery fee. Pickup is free.
- `/checkout` validates required customer details and Sri Lankan phone formats, with conditional delivery fields and a required demo acknowledgement. One simulated payment option collects no credentials. Successful checkout creates a snapshot before clearing the cart and coupon.
- `/order-confirmation/:orderId` restores the local demonstration snapshot, including ID, date, products, configurations, quantities, fulfilment and totals. Missing IDs have a recovery screen. Phase 3 will introduce the order history interface and rewards.
- React Context shares shopping state. Versioned LocalStorage stores validated cart lines, wishlist slugs, the coupon and up to 50 non-personal snapshots. Cart prices are derived from the current catalogue and builder rules. Checkout details are never saved or transmitted. Storage is browser-local and user-editable.
- Acceptance includes the original catalogue suite, automated tests for shopping rules, validation and persistence, a production build and responsive and keyboard checks. Existing Phase 1 routes and shareable menu filters remain supported.

## Phase 3 — Discovery, Rewards and Celebrations

- `/flavour-finder` ranks up to three available products by deterministic taste, mood, texture, ingredient and dessert-style scores. Budget is a hard constraint. Explain the result and provide the existing product shopping actions.
- `/mystery-scoop` selects a valid random builder configuration within the selected budget and scoop count. Honour flavour exclusions and topping or sauce toggles, and offer preview, customization and add-to-cart actions.
- `/flavour-of-the-day` rotates available scoop products by device-local date and applies a 15% per-unit offer. It takes precedence over percentage coupons and rewards, and can combine with FREESHIP. Show paused offers, recheck the checkout quote and preserve completed prices.
- `/rewards` earns one point per full LKR 100 of product spending after discounts, excluding delivery. Tier thresholds are 0, 100, 250 and 500 lifetime points. Reward selection requires an eligible cart and balance. Settlement deducts and earns once per order, without lowering the lifetime tier.
- `/gift-box-builder` supports six steps for 4, 6 or 9 mini tubs, independent flavours, packaging, occasion, preset greeting and extras. Provide an original live SVG preview, current pricing and cart editing for the distinct gift item type.
- `/party-orders` offers six event types, three conceptual packages and a local enquiry form. Validate contact information, current or future event dates and 1–100 whole guests. Show an illustrative estimate and clear personal data after successful demo submission.
- `/orders` displays up to 50 demo snapshots with items, totals, fulfilment and points. Search by ID, filter fulfilment and sort by date. Reorder validates current price and availability, explains skipped or changed items and requires confirmation before cart insertion.
- Migrate the Phase 2 LocalStorage schema to version 2 while retaining valid cart, wishlist, coupon and order records. Only retained historical orders contribute migrated points. Validate stored references and preserve balances when old summaries expire. Checkout and party personal information remain transient. Device-local data is user-editable and unsuitable for production transactions or loyalty accounting.
- Add Discover navigation and homepage links while preserving shared components, branding and the existing storefront. Acceptance includes automated rules and migration tests, a production build, Chrome verification at the seven specified widths and regression checks.

## Phase 4 — Final Polish and Deployment Preparation

**Status:** Complete for the portfolio release. Deployment awaits authorization and a production URL.

- Retain the storefront, both builders, promotions, points, simulated checkout and order history. Improve the homepage’s shopping entry points, compact-landscape layouts, builder SVGs, validation focus, browser-back scroll restoration and recoverable error states.
- Load secondary routes on demand, use a smaller motion feature set, reserve image space, and ship only the WOFF2 font files used by the English storefront.
- Keep the existing version 2 schema. Listen for cross-tab changes, reject detected stale writes, and use a Web Lock for checkout where supported. Browser-only storage remains best-effort, and concurrent ordinary writes can still race.
- Add route-specific client metadata, branded sharing artwork and noindex rules for private demo routes. Use Vite output in `dist` with Vercel SPA rewrites. Deployment remains a separate authorized step.
- Release checks cover automated business and storage regressions, production build, keyboard and responsive journeys, automated accessibility checks, privacy, and a local production preview. Automated scans cannot establish WCAG conformance. Actual Safari, physical-device and assistive-technology testing remain separate manual checks.
- Verification passed all 98 Vitest tests, including the 89 existing tests, the production build and the Git whitespace check. Chrome exercised 20 route states at 320, 375, 390, 768, 1024, 1440 and 1920 pixels, plus 667 × 375 and 844 × 390 landscape. Journey checks covered the existing storefront, both builders, promotion rollover, rewards, checkout, history, reorder, migration, storage coordination and privacy. Axe reported zero violations in the scanned route and interaction states.

## Future production considerations

The portfolio intentionally excludes accounts, a server-authoritative basket or loyalty ledger, payment credentials, real fulfilment, booking, delivery tracking and analytics. A commercial release would need transactional order and rewards storage, verified ingredient and availability data, accessibility testing with assistive technology, and prerendered or server-rendered public pages if per-route indexing is required.

All phases describe a demonstration. Authentication, a backend, a database and real payments are outside the planned storefront scope.
