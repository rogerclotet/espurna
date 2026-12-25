# Espurna · First public release

Checked 25 December 2026 for `dev.clotet.espurna`. Account access and form completion are owner-confirmed. Listing changes below are relative to the previous repository copy. Live console text has not been compared.

## Start here

- [x] [TestFlight](https://github.com/rogerclotet/espurna/actions/runs/51399524334) and [Play internal](https://github.com/rogerclotet/espurna/actions/runs/51399524251) workflows succeeded for v0.1.8. The Play bundle used version code 9 and target API 36.
- [x] [Support](https://rogerclotet.github.io/espurna/support.html) and [privacy](https://rogerclotet.github.io/espurna/privacy.html) returned HTTP 200 and matched the repository.
- [x] Prepare English (US), Catalan and Spanish (Spain) copy and five screenshots per size in the [Apple](apple/listing.md) and [Play](play/listing.md) folders.
- [x] Google Play production access is active and account testing requirements are satisfied.
- [x] Privacy declarations and age ratings are complete in both stores. Revisit them if data handling, SDKs or rated content change.
- [x] Use GitHub Releases for production. Both repository tracks are set to production. Merge the automation and reviewed assets before tagging. Use a prerelease for internal testing.

## Metadata to update

Apply the following changes in English (US), Catalan and Spanish (Spain) wherever the existing listing still uses the previous copy.

| Store | Update | Unchanged |
| --- | --- | --- |
| [App Store](apple/listing.md) | Full description, screenshots and English App Review notes | Names, subtitles, keywords, icon and URLs |
| [Google Play](play/listing.md) | Short and full descriptions, phone and both tablet screenshot sets | Titles, icon, feature graphics and URLs |

The descriptions now explain two-player Commander, saved life totals by table size, choosing colors and rolling for the starting player. The Play short descriptions highlight damage and poison. The Apple review notes clarify setup and the first-game guide.

### Automatic sync on production releases

Publishing a full GitHub Release syncs both text and screenshots for each store whose release track is set to `production`. Commit the reviewed listing files and PNGs **before tagging**. The workflows use the tagged copy and do not regenerate screenshots. Save any console-only edits in the repository first. Internal tracks, prereleases and build-only runs leave listings alone.

Apple updates the draft, replaces screenshots for the three locales and submits the selected build in one Fastlane run. If it fails, check the draft for partial updates before retrying. Play stages the listing, bundle, release notes and production track in one edit, validates it and commits it for review. A failed listing upload discards that edit. The two stores publish independently.

### Optional manual sync without a binary

1. Save any console edits you want to keep in the listing files first. The sync is one-way. Merge the reviewed copy and PNGs into main.
2. Run **Actions → Sync store listings** on main. Select Apple, Play or both, and choose screenshots, metadata or both. Leave **Upload changes** off to run local checks and inspect the parsed copy without using store credentials. This does not compare against live listings.
3. To apply, run again with **Upload changes** enabled. Avoid concurrent console edits. Check each store independently afterward. If one fails, retry just that store.

**Apple** uses the existing Prepare for Submission draft without changing its version or selecting a build. Metadata includes names, subtitles, keywords, full descriptions and the English review notes. Screenshot sync [replaces the draft’s screenshot sets](https://docs.fastlane.tools/actions/deliver/) for the three locales, including any extra sizes in those locales. Apple uploads are not atomic. Inspect the draft after any interruption. No App Review submission is made.

**Play** writes titles, short and full descriptions and/or the numbered phone and tablet sets. It skips unchanged sets and leaves other graphics and tracks alone. It requests a [commit that defers review](https://developers.google.com/android-publisher/api-ref/rest/v3/edits/commit) and fails if a review is underway. Google documents deferred review specifically for rejected changes. Treat the upload as potentially reviewable and check Publishing overview before and after the run. There is no automatic retry with review enabled.

**Manual sync setup** — configure the production environments below for the stores you want to sync. Permit the protected main branch for this workflow in addition to release tags. Both production environments currently allow only `v*` tags. Check the Google workload identity conditions allow this workflow and the service account has store presence permissions. Use an Apple key with listing edit access. The automatic production path uses release tags and does not require allowing main.

## Both stores

- [ ] Confirm account verification, agreements, seller and support contacts, EU trader declarations where applicable, pricing, countries and release timing. Check rights to names, artwork and fonts, including references to Magic and MTG.
- [x] Cleared seven npm audit findings with version-specific overrides for `css-select` under `react-native-svg` and `minimatch` under `@expo/fingerprint`. Espurna renders local SVG shapes and Expo uses the glob matcher for project fingerprinting. Recheck the overrides when upgrading either parent and remove them when upstream supports patched versions.
- [ ] Test fresh install and upgrade on phones and tablets in each language. Check light and dark themes, offline play, dice, 1v1, best of three, 2–6 player Commander, damage, tax, poison, history, saved starting life and resuming after restart.
- [ ] Review the tagged listing files before publishing. For console-only releases, run the manual sync or upload the assets yourself. Preview each localization and confirm links, order, cropping and legibility.

## App Store Connect

- [ ] Verify category, copyright, content rights and review contact. Update the [review notes](apple/listing.md#review-notes). No login is needed.
- [ ] Upload large iPhone and 13-inch iPad sets, plus medium iPhone where desired. Check [Apple’s screenshot sizes](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) and review the icon from the build.
- [ ] Check privacy manifests and confirm the export compliance answer. Resolve build warnings and outstanding submissions. See [Apple’s submission guide](https://developer.apple.com/app-store/submitting/).
- [ ] For manual submission, save the listing, set the draft’s Version to the chosen build’s marketing version and save. [Select the tested build](https://developer.apple.com/help/app-store-connect/manage-builds/choose-a-build-to-submit), choose manual or automatic release, add it for review and submit. Confirm the review status.

## Google Play Console

- [ ] Confirm Play App Signing, upload certificate, [target API](https://support.google.com/googleplay/android-developer/answer/11926878), native 16 KB page support and device compatibility in App Bundle Explorer. Review the pre-launch report and resolve blocking issues.
- [ ] Check the default language (Catalan), translations, category, developer email, website, privacy URL, 512 × 512 icon and localized 1024 × 500 feature graphics. Upload the native phone, 7-inch and 10-inch sets in numbered order. See [Play asset requirements](https://support.google.com/googleplay/android-developer/answer/9866151).
- [ ] Check for any remaining [App content](https://support.google.com/googleplay/android-developer/answer/9859455) prompts on access, ads and target audience.
- [ ] For manual submission, promote the tested bundle to production, add localized release notes, review countries and warnings, then send changes for review. Check Publishing overview for pending actions.

## If using GitHub for production

- [x] Configured `app-store-production` for `v*` tags with the dedicated Espurna GitHub Production key. Verified its App Manager role, Espurna API access and GitHub configuration. TestFlight keeps its separate Developer key.
- [ ] Check the `app-store` signing setup and Xcode 27 runner before publishing.
- [x] Confirmed the `play-production` service account `espurna-play-production@espurna-play.iam.gserviceaccount.com` has Espurna app information and production release permissions in Play Console.
- [x] Confirmed **Manage store presence** is enabled for Espurna on the production service account. The release workflow updates listing text and screenshots in the same edit as the production release.
- [ ] Verify GitHub Actions can authenticate through the `play-production` workload identity provider. Review tag restrictions and approval rules for both environments. Only branch policies were visible for Play production.
- [ ] Merge the candidate into main. Choose a fresh, increasing `vMAJOR.MINOR.PATCH` tag on main. CI uses the workflow run number on iOS and derives Android codes from the tag. A manual workflow dispatch only builds. A GitHub prerelease always targets internal testing.
- [ ] Save any listing edits before releasing. Internal TestFlight uploads leave the listing alone. On production, Fastlane creates a version if needed or advances an older **Prepare for Submission** draft in place to the tag version, then selects the workflow’s build. Resolve newer drafts, mismatched review states or active reviews in App Store Connect first.
- [ ] Review the GitHub Release body. Both workflows extract store notes automatically. Without locale headings, the cleaned body becomes English only. For translations use `## ca`, `## en-US` and `## es-ES` sections. Keep each locale within 500 UTF-16 code units. Check for pending Play edits or an existing Apple review.
- [x] Set and verified both GitHub repository variables `IOS_RELEASE_TRACK` and `PLAY_RELEASE_TRACK` as `production`. An unset or internal track sends that store’s build to internal testing.
- [ ] Publish a full GitHub Release only when both stores are ready. Apple requests **automatic release after approval** and Play requests a **full rollout**.
- [ ] Follow both workflow logs and store review messages. After approval, complete any manual release steps, check live listings in all languages, install from each storefront and monitor crashes, Android vitals and support email.
