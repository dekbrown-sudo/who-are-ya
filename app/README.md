# WHO ARE YA? — phone app

Two ways to have WHO ARE YA? as an app.

## 1. Home-screen app (free, works now)

The live site (whoareya-quiz.netlify.app) is an installable web app:
`manifest.webmanifest`, `sw.js` and `pwa.js` in the repo root.

- **iPhone:** open the site in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open it in Chrome and tap **Install** on the black bar at the bottom
  (or menu ⋮ → Install app).

It opens full screen with its own icon and still loads if you lose signal
(the leaderboard needs the internet). The install bar never shows mid-quiz,
so it can't trip the anti-cheat.

## 2. App Store and Google Play (this folder)

A [Capacitor](https://capacitorjs.com) shell around the live site, so every
quiz, player and leaderboard change on Netlify shows up in the app straight
away with no store update.

- App id: `com.dekbrown.whoareya` (change in `capacitor.config.json` before the first upload if you want another)
- Portrait only, yellow splash, icons in `ios/` and `android/` generated from `assets/`
- `www/offline.html` shows if the phone has no signal
- Anti-cheat: the app fires the same "left the screen" events as the browser and loads the live site, so the rules (30-second grace, 3 breaks, signal drops never count) apply in the app with no store update.

### What you need

| | Cost | Need |
|---|---|---|
| Google Play | $25 one-off | Google Play Console account, Android Studio (Mac or PC) |
| App Store | $99 / £79 a year | Apple Developer Program, a Mac with Xcode |

### Build

Needs Node 24+.

```
cd app
npm install
npx cap sync
npx cap open android   # Android Studio → Build → Generate Signed App Bundle
npx cap open ios       # Xcode → set your Team → Product → Archive
```

To change the icon or splash, replace the images in `assets/` and run `npm run icons`.
