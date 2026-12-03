# Skunkworks Qatar

The public software catalogue for [skunkworksqatar.com](https://skunkworksqatar.com/) is a static site. Serve the repository root with `python3 -m http.server 8000`. Published pages need no server-side rendering, remote font or third-party script.

## Arabic and English

The home page, `index.html`, is Arabic (`ar-QA`, right-to-left). The English page is `en/index.html` (`en-QA`, left-to-right). Both contain the complete catalogue and working contact, enquiry and language links without JavaScript. The language control uses the native labels **العربية** and **English**.

Edit the shared products, Qatar destinations and translations in `src/content.mjs`, and edit the common page structure in `src/render.mjs`. Then run `npm run build` to regenerate both pages. Commit the generated pages with their source changes. `npm run build:check` checks that the published HTML matches the source without rewriting it. Generation uses only Node built-ins and does not require a package install.

The catalogue has a single set of eight numeric unit prices in QAR. The generator formats these for each language; the `data` values remain numeric. English product names, telephone numbers and email addresses preserve their left-to-right direction within the Arabic page. WhatsApp opens a draft for the customer to review and send. The site does not submit an order itself.

The header and footer lead to Qatar products, services, the Doha team and the Qatar storefront. The footer's **Store privacy policy** link refers specifically to the published Qatar store policy. It does not describe a separate policy for this catalogue website.

## Brand sources

- The local tokens, components, cards and feature photograph come from [Skunkworks Design System 1.0.0 at 2dfed7b](https://github.com/skunkworks-africa/brand/tree/2dfed7baeec8ff34a3585647a6189e3624606c5c). Load tokens first. [Colours](https://brand.skunkworks.africa/colour/), [cards](https://brand.skunkworks.africa/cards/) and [forms](https://brand.skunkworks.africa/forms/) describe their intended use.
- The navigation uses the [approved inverse master](https://github.com/skunkworks-africa/www/blob/9bd6ef6093472a6b3aa6b559731b64eb2f9c8018/assets/logo-white.svg) on Ink Navy. Keep the original proportions and clear space specified in the [logo guidance](https://brand.skunkworks.africa/logos/).
- The responsive shell follows the [navigation guidance](https://brand.skunkworks.africa/navigation/), with Qatar destinations, an explicit language choice, a theme control and a native mobile drawer. The grouped footer follows the brand site's structure. [Accessibility guidance](https://brand.skunkworks.africa/accessibility/) applies to both languages and themes.

## Browser checks

With Node 22+ and Python 3 available, run `npm ci`, `npx playwright install --with-deps chromium`, then `npm test`. The pretest hook verifies that both generated pages match the shared source. The browser tests serve the site locally, intercept WhatsApp navigation and save desktop and mobile previews in `test-results/`. The existing GitHub workflow runs these same checks on pushes and pull requests.
