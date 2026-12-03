# Skunkworks Qatar

The corporate homepage for [skunkworksqatar.com](https://skunkworksqatar.com/) introduces the Qatar team, business solutions, services and ways to get in touch. Products, prices and purchases belong in the separate Qatar Shopify store. The homepage contains no product catalogue, order forms, quantity controls or price calculations.

Serve the repository root with `python3 -m http.server 8000`. Published pages need no server-side rendering, remote fonts or third-party scripts. The existing navy hero, local photograph and approved inverse logo are preserved.

## Arabic and English

The default home page, `index.html`, is professional Arabic for Qatar (`ar-QA`, right-to-left). English is at `en/index.html` (`en-QA`, left-to-right). Both contain complete company content and working contact, enquiry and language links without JavaScript. The language control uses the native labels **العربية** and **English**. Explicit language and theme choices are remembered when browser storage is available; a first visit follows Arabic and the operating system's colour preference.

Edit Qatar destinations and translations in `src/content.mjs`, and the common page structure in `src/render.mjs`. Run `npm run build` to regenerate both pages. Commit generated pages with source changes. `npm run build:check` verifies published HTML matches the source without rewriting it. Generation uses only Node built-ins.

## Qatar navigation and commerce

Header, drawer and footer use the same Qatar destinations: About, Solutions, Services, Contact and Qatar store; the footer also links to How we work. The native mobile drawer supports keyboard operation, Escape, explicit close and focus return. Phone numbers, email addresses and Latin names retain left-to-right direction within Arabic content. The old `#products` anchor leads to the store section for incoming links.

The requested store destination is **https://store.skunkworksqatar.com/**. `commerce.ready` is intentionally **false**: on 3 December 2026, public DNS returned NXDOMAIN for that host and Shopify still reported `shop.skunkworksqatar.com` as primary. While the migration is pending, Store opens the local section, which explains the new address is being prepared and links to a Doha product enquiry. The new domain is displayed as text; no customer is sent to an unconnected host. The previous `shop` host is not linked from either generated homepage.

Before setting `commerce.ready` to true:

1. Connect the `store` subdomain to the existing Qatar Shopify account through its authorised DNS provider and Shopify Domains settings.
2. Verify working DNS and HTTPS, the Qatar store identity, product browsing and its published privacy policy at the new host.
3. Set the new host as Shopify primary, keep the previous host redirecting, and verify a representative product path redirects correctly.
4. Change the readiness flag, regenerate both pages and run the checks. The ready state enables the store, catalogue and specifically labelled **Store privacy policy** links; it does not assert a privacy policy for this separate corporate website.

No DNS, Shopify product, pricing, checkout or theme change is made by this codebase. WhatsApp links open a draft or conversation for the visitor to review and send; the website sends no message itself. The site adds no analytics, tracking scripts or remote fonts.

## Brand sources

- Local tokens, components, cards and the feature photograph: [Skunkworks Design System 1.0.0 at 2dfed7b](https://github.com/skunkworks-africa/brand/tree/2dfed7baeec8ff34a3585647a6189e3624606c5c). Load tokens first. Current brand release and navigation guidance were rechecked at `821efe77731e5bd8af88afbb2aa7f8269155ef4d`; the documented release remains 1.0.0.
- Navigation: [approved inverse master](https://github.com/skunkworks-africa/www/blob/9bd6ef6093472a6b3aa6b559731b64eb2f9c8018/assets/logo-white.svg) on Ink Navy, with original proportions and clear space from the [logo guidance](https://brand.skunkworks.africa/logos/).
- Responsive shell: [navigation guidance](https://brand.skunkworks.africa/navigation/) with Qatar destinations, language choice, theme control and native mobile drawer. The grouped footer adapts the brand structure for Qatar. Both languages and themes follow the [accessibility guidance](https://brand.skunkworks.africa/accessibility/).

## Checks

With Node 22+ and Python 3, run `npm ci`, `npx playwright install --with-deps chromium`, then `npm test`. The pretest hook verifies the generated pages.

The browser suite checks company content, absence of the old catalogue and prices, Qatar-only destinations, pending and ready store rendering, language preferences, theme preferences, blocked storage, no-JavaScript operation, mobile keyboard navigation, four viewport sizes in both themes, automated accessibility and 200% text sizing. WhatsApp navigation is intercepted during tests; no messages are sent. Desktop/mobile previews are saved to `test-results/` and the GitHub workflow runs the same suite on pushes and pull requests.
