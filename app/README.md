# StreetCollective iPhone app

Shows https://www.streetcollective.co/ as an app. Links to Instagram, WhatsApp, Partiful, the team form and maps open outside it. Change the site and the app changes with it; no new build is needed.

## Put it on TestFlight

You need Node.js 22.13 or newer, a free Expo account and an Apple Developer account. In this folder:

```
npm install
npm run testflight
```

Sign in to Expo and Apple when it asks, and say yes when it offers to set things up. The app is built on Expo's computers, so no Mac is needed. When it's done, open https://appstoreconnect.apple.com, go to the app's TestFlight tab, make an internal group and add yourself. Then install Apple's TestFlight app on the iPhone.

A TestFlight build stops working after 90 days. Run the command again for a new one.

The app's id at Apple is `co.streetcollective.app` in `app.json`. It can't be changed after the first upload.
