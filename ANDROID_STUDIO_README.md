# Remix Remix Kids Coloring & Learning Games — Android Studio Project

Welcome to the complete, production-ready Native Android project for **Remix Remix Kids Coloring & Learning Games**, built using **Kotlin**, **Jetpack Compose**, **Room Database**, **DataStore Preferences**, and **Clean Architecture (MVVM)**.

This native Android application is a 100% faithful recreation of the Google AI Studio Web Preview (`https://ai.studio/apps/295354fc-e9ac-4006-92a3-fbf451e7bc01`).

---

## 🛠 Project Structure & Technology Stack

- **Target SDK:** 34 (Android 14)
- **Min SDK:** 24 (Android 7.0 Nougat)
- **Language:** Kotlin 1.9.23
- **UI Framework:** Jetpack Compose (BOM 2024.04.01 + Material 3)
- **Navigation:** Jetpack Navigation Compose (`ScreenType` route architecture)
- **Database / Cache:** Room 2.6.1 + Coroutines Flow
- **Sound Engine:** Low-latency PCM synthesized `SoundManager` via Android `AudioTrack` (Zero external audio file failures, 100% offline)
- **Image & Vector Loading:** Coil Compose 2.6.0 + Android AssetManager

---

## 🚀 How to Open and Run in Android Studio

1. **Extract the ZIP Archive:**
   Extract `RemixKidsColoringLearning_ANDROID_STUDIO_COMPLETE.zip` to your computer.
2. **Open Android Studio:**
   - Launch Android Studio (version Hedgehog, Iguana, Jellyfish, or newer).
   - Click **File > Open...** (or **Open an Existing Project** from the Welcome screen).
   - Select the extracted folder containing `settings.gradle.kts` and the `app/` folder.
3. **Gradle Sync:**
   - Android Studio will automatically recognize the Gradle build files and start syncing dependencies.
   - Recommended JDK: **Java 17 (Azul Zulu, Eclipse Temurin, or Android Studio bundled JDK)**.
4. **Run the App:**
   - Select an Android Virtual Device (AVD, e.g. Pixel 7 / Pixel Tablet, API 28+) or plug in a physical Android phone via USB.
   - Click the green **Run (▶)** button or press `Shift + F10`.
   - The app will start with the whimsical 3D animated `SplashScreen`, display the high-res mascot, and seamlessly transition into the interactive `HomeScreen`.

---

## 📱 Navigation & Screen Inventory

All 20 screens mirror the Web Prototype:
1. `ScreenType.SPLASH` -> `SplashScreen.kt` (3D lion mascot banner, sound fanfare, safety badges)
2. `ScreenType.HOME` -> `HomeScreen.kt` (LazyVerticalGrid, Daily Missions, Rewards Hub, 10 Activity cards)
3. `ScreenType.COLORING` -> `ColoringBookScreen.kt` (265 pages, 8 categories, magic flood-fill, rainbow brush)
4. `ScreenType.ABC` -> `AbcLearningScreen.kt` (26 phonics lessons, uppercase/lowercase tracing, paired coloring)
5. `ScreenType.NUMBERS` -> `NumbersScreen.kt` (100 interactive number lessons, quantity visualization)
6. `ScreenType.SHAPES` -> `ShapesColorsScreen.kt` (Interactive geometric discovery & color mixing)
7. `ScreenType.JIGSAW` -> `JigsawPuzzleScreen.kt` (4, 9, 16, 25 piece magnetic snap puzzle solver)
8. `ScreenType.MATCHING` -> `MatchingGameScreen.kt` (Animal and item drag-and-match pairs)
9. `ScreenType.MEMORY` -> `MemoryGameScreen.kt` (Card flipping memory brain quests with star bonuses)
10. `ScreenType.MINIGAMES` -> `MiniGamesScreen.kt` (Balloon pop, fruit slice, musical xylophone)
11. `ScreenType.MY_ARTWORK` -> `MyArtworkScreen.kt` (Gallery of saved drawings with export and re-edit)
12. `ScreenType.REWARDS` -> `RewardsScreen.kt` (Achievements, badges, lucky wheel spin, total stars)
13. `ScreenType.DAILY_REWARDS` -> `DailyRewardsScreen.kt` (7-day calendar check-in with progressive gifts)
14. `ScreenType.STICKER_ALBUM` -> `StickerAlbumScreen.kt` (Collectible themed albums with sticker placement)
15. `ScreenType.STICKER_STORE` -> `StickerStoreScreen.kt` (In-game star exchange for rare sticker packs)
16. `ScreenType.PARENT_DASHBOARD` -> `ParentDashboardScreen.kt` (Math gate, playtime limits, reports)
17. `ScreenType.CAKE_STUDIO` -> `CakeStudioScreen.kt` (Multi-tier cake builder, frosting, candy toppers)
18. `ScreenType.CREATIVE_HUB` -> `CreativeHubScreen.kt` (15 Creative studios & doodle canvas)
19. `ScreenType.PROGRESS` -> `ProgressScreen.kt` (Detailed learning analytics, skill breakdown)
20. `ScreenType.SETTINGS` -> `SettingsScreen.kt` (Audio toggles, language switcher, data reset)

---

## 🎨 Design System & Visual Tokens

- **Sky Blue:** `#54C8F5`
- **Sunshine Yellow:** `#FFD65A`
- **Cheerful Pink:** `#FF85A2`
- **Emerald Green:** `#10B981`
- **Soft Coral:** `#FF817A`
- **Mint Green:** `#73DDB3`
- **Lavender:** `#B9A2FF`
- **Warm Background:** `#FFF9F0`
- **Typography:** Fredoka (headings and cartoon titles) & Nunito (body copy, instructions)

Enjoy building and publishing this educational experience for kids worldwide!
