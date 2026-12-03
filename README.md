# Scoopora

**Happiness in Every Scoop.** Scoopora is a fictional Sri Lankan ice cream storefront and frontend portfolio project. Phase 1 lets visitors discover desserts, browse a catalogue of 36 products in six categories, review product details and try a local-only contact form.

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

- **Home** includes a dismissible seasonal announcement, sticky navigation, hero, highlights, dessert categories, popular flavours, builder preview, curated best sellers, seasonal collection, story, browsing steps, celebrations, FAQs, final menu link and footer.
- **Menu** combines case-insensitive search, category, flavour, min/max price, featured and seasonal filters. Sorting and filters use shareable URL parameters.
- **Product details** include representative photography, illustrative ingredients and allergens, LKR pricing and related items. Unknown slugs and routes have a custom 404 experience.
- **About** covers the fictional brand, flavour inspiration, values and illustrative preparation.
- **Contact** includes validation, a local success message and FAQs. No contact data is sent or stored.

## Stack and structure

React and JavaScript run on Vite, with React Router, Tailwind CSS, Framer Motion, Lucide React, Fontsource and Vitest. The catalogue lives in `src/catalogue.js`, shared presentation in `src/components.jsx`, pages in `src/pages.jsx`, and routing and layout in `src/main.jsx`. The visual system is in `src/styles.css`. Local imagery and SVG branding live in `public/`.

## Asset sources

The original hero and the 16 dessert, ingredient and preparation images in `public/images/` were generated for Scoopora with OpenAI ImageGen. No third-party stock imagery or commercial branding was used. The images are optimized local WebP files. Many catalogue items share representative photography by dessert type or flavour. The SVG mark and wordmark were created for this project. See [LICENSE](LICENSE) for project licensing. Fredoka and Poppins are supplied by Fontsource under the SIL Open Font License, with notices in the installed font packages.

## Demonstration limits and roadmap

Prices, recipes, availability and dietary information are illustrative. There are no physical stores, live orders or real payments.

1. **Foundation and Storefront** — editorial home, catalogue, product details, about, contact and 404.
2. **Interactive Shopping** — ice cream builder, cart, wishlist, checkout and discounts.
3. **Discovery and Rewards** — flavour finder, mystery scoop, flavour of the day, loyalty rewards, gift box builder, party orders and order history.
4. **Release Refinement** — final UI, accessibility, performance, testing and deployment.

The complete planned scope is in [PRD.md](PRD.md).
