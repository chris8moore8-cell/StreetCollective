# The Street Collective

The website, in the same style as the iPhone app. Static, no build step: Vercel deploys `main` as-is.

- `index.html`: the pages (Home, Pickup, Cup, Gallery, Shop), one per `#link`
- `site.css`: how it looks
- `site.js`: how it moves, plus the settings at the top: the app's link, pickup hours, cancelled dates, shop fits
- `privacy/`: the privacy page. The app links to it, so keep it at `/privacy`
