# Espurna

A React Native life counter for two Magic players sharing a phone or tablet. Play a single game or a best-of-three match in Catalan, Spanish, or English.

## Run locally

Use Node 24.3 or later in the 24.x line. Install dependencies with `npm ci`. Use `npm run ios` for the iOS simulator or `npm run android` for an Android emulator or connected device. The native builds use Expo and require the corresponding Xcode or Android development tools. Use `npm run web` for a browser preview.

Run `npm run typecheck` and `npm test` to check the types and match rules. The test runner uses Node's built-in TypeScript stripping.

## At the table

Choose a match length and starting life, then start the duel. Each player's controls face their side of the table. Tap the center button to record a game result, reset both life totals, change the language, or leave the match.

Reaching zero offers a win for the opponent. Choose another result or keep playing if appropriate. In best-of-three, a draw starts another game and the first player with two wins takes the match. The app saves the active match and setup preferences on the device.
