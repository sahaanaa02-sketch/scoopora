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

- Add a scoop builder with configurable scoops, cones and toppings, live LKR pricing and a review step.
- Add cart quantity and removal controls, a wishlist and a checkout simulation with price breakdown and confirmation.
- Support illustrative discount codes with validation and transparent totals. Use React Context for shared shopping state and LocalStorage for appropriate shopping persistence.

## Phase 3 — Discovery, Rewards and Celebrations

- Add a flavour finder quiz, a mystery scoop recommendation and a flavour-of-the-day feature.
- Add demo loyalty rewards, a gift box builder, party order enquiries and order history.
- Carry demo messaging through the discovery and order flows. Use fictional data and define validation, empty states and persistence for each feature.

## Phase 4 — Release Refinement

- Review visual consistency and content across routes. Audit keyboard and screen reader use, contrast and reduced motion.
- Optimize imagery, fonts and bundles. Extend regression and cross-browser testing.
- Verify production routing and deploy when authorized.

All phases describe a demonstration. Authentication, a backend, a database and real payments are outside the planned storefront scope.
