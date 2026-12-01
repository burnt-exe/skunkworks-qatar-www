# Skunkworks Qatar

The public software catalogue for [skunkworksqatar.com](https://skunkworksqatar.com/) is a static site. Open `index.html` or serve the repository root with `python3 -m http.server 8000`. The page needs no build, remote font or third-party script.

The eight product cards in `index.html` contain the catalogue. A card's `data` element holds the numeric unit price in QAR and its visible label. Keep the two in sync when changing a price. WhatsApp opens a draft for the customer to review and send. The site does not submit an order itself.

## Brand sources

- The local tokens, components, cards and feature photograph come from [Skunkworks Design System 1.0.0 at 2dfed7b](https://github.com/skunkworks-africa/brand/tree/2dfed7baeec8ff34a3585647a6189e3624606c5c). Load tokens first. [Colours](https://brand.skunkworks.africa/colour/), [cards](https://brand.skunkworks.africa/cards/) and [forms](https://brand.skunkworks.africa/forms/) describe their intended use.
- The navigation uses the [approved inverse master](https://github.com/skunkworks-africa/www/blob/9bd6ef6093472a6b3aa6b559731b64eb2f9c8018/assets/logo-white.svg) on Ink Navy. Keep the original proportions and clear space specified in the [logo guidance](https://brand.skunkworks.africa/logos/).

## Browser checks

With Node 22+ and Python 3 available, run `npm ci`, `npx playwright install --with-deps chromium`, then `npm test`. The tests serve the site locally, intercept WhatsApp navigation and save desktop and mobile previews in `test-results/`. The GitHub workflow runs the same checks on pushes and pull requests.
