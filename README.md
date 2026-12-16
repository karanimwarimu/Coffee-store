# Gibbs Coffee storefront

Plain static site: no build step, no backend, no API keys.

    index.html   page
    styles.css   liquid-glass styles, light/dark themes
    app.js       configurator, cart, M-Pesa copy, WhatsApp order
    assets/      product photos, brew poster, and coffee-leaf SVG mark

## Deploy on Cloudflare

Pages: connect the GitHub repo, framework preset "None", build command empty, output directory `/`.
Or Workers static assets: `assets.directory = "."` in your Worker config.

## Edit

Prices, WhatsApp and M-Pesa numbers are constants at the top of `app.js`
(WA_NUMBER, MPESA_NUMBER, SIZES). The number is also in `index.html` (nav, footer, pay card).
