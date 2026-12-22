# Espurna

A React Native life counter for Magic on phones and tablets. Duel supports single games and best-of-three matches in Catalan, Spanish, or English. Commander supports three to six players and defaults to four players with 40 life. Tap the map below your life total to adjust damage from each opposing commander. Adding damage subtracts life, and removing damage restores it. Tap your own zone or the center × to return. A red outline flags 21 damage from a single commander. At zero life or below, a muted portrait with a skull replaces the life total and map. Tap the skull to add life or hold to add ten.

In either mode, tap to change a counter by one or hold to change it by ten. The board shows net changes until five seconds after the last adjustment. **History** groups those changes into one row per window, newest first, with a column for each player. It survives reopening the app and clears when you start another game.

Active games keep the screen awake on supported devices. Turn off tap and hold feedback in **Settings → Haptic feedback**.

## Run locally

Use Node 24.3 or later in the 24.x line and install dependencies with `npm ci`. Expo generates the native projects from `app.json` when you first build each platform.

- **Android.** Install JDK 17 and set `ANDROID_HOME` to your Android SDK. Install the Android 37.0 SDK platform, Build Tools 37.0.0, NDK 27.1.12297006, and CMake 3.22.1 through Android Studio's SDK Manager. Use `npm run android` for an emulator or connected device.
- **iOS.** On macOS, install Xcode with an iOS Simulator runtime and install CocoaPods. Use `npm run ios` for the simulator. To run on an iPhone or iPad, generate the project with `npx expo prebuild --platform ios`, select your Apple development team under Signing & Capabilities in `ios/Espurna.xcworkspace`, then use `npm run ios -- --device`.

Use `npm run web` for a browser preview. After native configuration changes, run `npx expo prebuild --clean` to regenerate the projects before building again.

Run `npm run typecheck` and `npm test` to check the types and match rules. The test runner uses Node's built-in TypeScript stripping.

Run `npx playwright install --only-shell chromium` once, then `npm run test:web` to test restoring a match after reloading the Expo web app.

Pull requests to `main` run type checks, unit tests, and the Chromium smoke test.

The setup screen uses Android system colors on Android 12 and later, with a warm light and dark palette elsewhere. On supported iOS devices, the controls use Liquid Glass. To regenerate the app and store icons from the shared spark in `src/brand.ts`, run `node scripts/icons.mjs` with Playwright Chromium installed.

## Android releases

To build a signed APK on demand, open **Actions → Android APK → Run workflow** in GitHub and select `main`. Download `espurna-android.apk` from that run's Artifacts section in GitHub Actions.

To publish an APK under GitHub Releases, tag a commit on `main` that contains the workflow and publish a release for that tag. Use an increasing tag such as `v0.1.1`. The workflow builds the tagged commit and attaches `espurna-android.apk` to the release. GitHub's immutable releases setting must stay off for uploads after publication.

Release builds derive the APK and Play bundle versions from the tag. For example, `v0.1.1` produces version 0.1.1 with code 2. No version file edits are needed. Manual APK builds use the checked-in development defaults. Keep the same signing key so users can install updates over existing copies of the app.

Signing uses two GitHub Actions secrets. Set `ANDROID_KEYSTORE_BASE64` to the base64-encoded PKCS#12 keystore with alias `espurna` and `ANDROID_KEYSTORE_PASSWORD` to its password. Keep a private backup of both because GitHub Actions secrets cannot be retrieved from the repository settings.

Follow the [store release guide](docs/store-releases.md) for the first manual Google Play upload, automated updates and App Store setup. Both stores default to internal testing. See the localized listing copy and screenshots for [Google Play](store/play/listing.md) and the [App Store](store/apple/listing.md).

## At the table

Choose Duel or Commander on the home screen. Tap the controls below the preview to change match length or player count and starting life. Tap a seat to choose its color. Choosing an occupied color swaps the two seats. Choose **Roll & start** to decide who goes first, or **Start without rolling** to go straight to the board. Each player's controls face their side of the table. Tap the center spark to record a game result, view history, open settings, or return home. Choose **Continue match** to resume a paused game. Starting a new game replaces it.

On Android, the board fills the display behind the navigation bar. Swipe back once to bring up the end-match confirmation. Swipe back again to cancel. Duel life controls ignore the outer edges of the screen. Commander accepts taps up to the top and bottom edges wherever the system delivers them. Both modes ignore drags.

Reaching zero offers a win for the opponent. Choose another result or keep playing if appropriate. In best-of-three, a draw starts another game and the first player with two wins takes the match. The app saves the active match and your preferences on the device.
