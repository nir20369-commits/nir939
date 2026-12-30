# Kids Coloring & Learning Games

Ultra-HD cartoon coloring, phonics, numbers, puzzles, stories, and mini-games app built with React, Vite, Tailwind CSS, and an Android WebView wrapper.

## Run Locally

**Prerequisites:** Node.js 24+

1. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
2. Run the live app:
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   npm run preview
   ```

## Deploy Live Preview on GitHub Pages

Do **not** open the root `index.html` directly or deploy from the `main` branch root (it uses TypeScript/Vite source files that must be built first).

1. Push this project to GitHub.
2. In your GitHub repository, open **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. The **Deploy Web Preview to GitHub Pages** workflow builds `dist/` with all relative `./` assets, images, audio, fonts, stylesheets, `sw.js`, and `manifest.webmanifest`, and publishes the exact preview app.

## Build Android APK on GitHub Actions

1. Push this project to `main` (or run the workflow manually from **Actions → Build Kids Studio Android APK → Run workflow**).
2. The workflow builds the production web app, copies `dist/` into `app/src/main/assets/www/`, compiles the Android APK with Gradle 8.9 + SDK 35, and uploads the `KidsStudio-Debug-APK` artifact.
