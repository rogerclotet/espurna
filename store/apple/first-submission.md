# Espurna · First App Store submission

Continue in [App Store Connect](https://appstoreconnect.apple.com/apps) under Apps → Espurna. Save each language before switching. These steps assume Catalan is the primary language.

## 8. Add the store descriptions

1. Open General → App Information. Use the language menu to select Catalan and add English (U.S.) and Spanish (Spain) if missing. Enter the localized name and subtitle below. Check name availability before saving.
2. Open the draft iOS version under Distribution. For each language, copy the keywords and description from the linked section. Start with the paragraph introducing Espurna and end with the unofficial-app disclaimer. Omit the Markdown labels. Promotional text is optional.
3. Enter https://rogerclotet.github.io/espurna/support.html as the Support URL. Confirm https://rogerclotet.github.io/espurna/privacy.html under App Privacy.

| Copy | Name | Subtitle |
| --- | --- | --- |
| [Català](listing.md#català) | Espurna: Comptador de vides | MTG: Commander i 1v1 |
| [English](listing.md#english-us) | Espurna: Life Counter | MTG: Commander and 1v1 |
| [Español](listing.md#español-españa) | Espurna: Contador de vidas | MTG: Commander y 1v1 |

[Apple localization instructions](https://developer.apple.com/help/app-store-connect/manage-app-information/localize-app-information/)

## 9. Add screenshots

In App Previews and Screenshots, select the matching language folder (ca, en-US or es-ES). Upload the iphone images for large iPhones and the ipad images for 13-inch iPads. Replace any older images. Check the order in both tabs for all three languages.

1. Commander for four players
2. Duel for 1v1
3. Life history
4. Match options
5. Setup

Check the [screenshot folders](listing.md) and [Apple specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/).

## 10. Add review information

Leave Sign-in required unchecked. Enter the review contact’s name, email and phone with country code. Paste the [English review notes](listing.md#review-notes) in Notes. These walk the reviewer through Commander first, then Duel.

## 11. Choose the release method

Under App Store Version Release, select Manually release this version and save. This keeps the first launch under your control after approval. [Release options](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/select-an-app-store-version-release-option/)

## 12. Check the listing and compliance

Confirm category, copyright, age rating, content rights, availability, pricing, privacy answers, applicable agreements and EU trader details. Verify declarations against the build you intend to ship. You can save the draft here while waiting for a build.

## 13. Select the tested build

Keep IOS_RELEASE_TRACK unset or internal for the first submission. Use the [TestFlight instructions](../../docs/store-releases.md#first-ios-release) if needed. Match the draft version to the uploaded version without the leading v. Under Build, click +, select the tested build, complete any export compliance prompts and save. [Choose a build](https://developer.apple.com/help/app-store-connect/manage-builds/choose-a-build-to-submit/)

## 14. Submit and release

Click Add for Review. Open the draft submission, check the version and build, then click Submit for Review. After approval, open the pending version and click Release This Version when ready. Enable automated production releases only after the first version is live. [Apple submission instructions](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/)
