# Espurna store releases

Android and iOS use `dev.clotet.espurna`. The GitHub APK, Play and App Store workflows run independently. Published GitHub Releases default to Play internal testing and internal TestFlight. Prereleases always use those tracks. Each store has an independent production switch. Without Apple credentials that job can fail independently of Play. A manual Google Play workflow run only builds an AAB.

## Google Play launch checklist

### 1. Start here for internal testing

1. **Espurna 0.1.0 (code 1) has already been uploaded.** Keep the existing signing key. If the internal rollout is complete, go straight to step 2 below for API access. If the bundle is in the library, use it for the first rollout. For a changed bundle before API setup, run [Google Play release](https://github.com/rogerclotet/espurna/actions/workflows/play-store.yml) manually on main with version `0.1.1` and download the play-bundle artifact. A blank manual version uses the checked-in default. Use a higher tag for your next release if you upload the manual build.
2. In [Play Console](https://play.google.com/console/), finish any developer verification prompts. Open the existing Espurna record if present. Otherwise choose **All apps → Create app**, English (United States), Espurna, App, and your pricing. Free fits the current app. Confirm pricing carefully before rollout. Complete the declarations. Verify the developer account and package before uploading.
3. Under **Test and release → Testing → Internal testing → Testers**, create and select an email list with your own Google Play account and any testers. Add a feedback address and save. You can start with one person and up to 100. Internal-only testing can start before listing completion and is exempt from the Data safety form. [Testing guidance](https://support.google.com/googleplay/android-developer/answer/9845334) · [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)
4. Under **Releases → Create new release**, enable Play App Signing with a Google-generated app signing key. Upload **espurna-play.aab**. Paste [release notes](../store/release-notes/en-US.txt) in English. Save, review, fix errors and start the internal rollout. Complete any pending submission in Publishing overview. This manual upload initializes the [Publishing API](https://developers.google.com/android-publisher/edits). If code 1 is already in the library, reuse it or build a higher code for changed bytes.
5. Check App integrity → Upload key certificate against GitHub’s PLAY_UPLOAD_CERT_SHA256 and confirm 16 KB support in App Bundle Explorer. Copy the opt-in link from Testers. Open it as a listed account, join, install from Play and try a dice roll, a best-of-three match, reopening mid-game and changing languages. A GitHub APK with a different signature needs uninstalling first, which can erase saved data. The old app.espurna.duel package is separate.
6. Merge the workflow changes before publishing any GitHub Release. The previous workflow targeted production. Complete step 2 below before using a release to test automation.

### 2. Automate internal updates

Use [Google Cloud Shell](https://shell.cloud.google.com/) or a terminal with gcloud authenticated and access to a Google Cloud project. Use the same developer account or an authorized administrator for the Play invitation. Replace the project ID. The repository ID is public. Each track gets a separate pool, provider and service account so an internal token cannot assume the production identity. Run once per track.

```sh
track=internal
play_project=your-google-cloud-project-id
play_project_number=$(gcloud projects describe "$play_project" --format='value(projectNumber)')
play_account="espurna-play-$track@$play_project.iam.gserviceaccount.com"
play_pool="projects/$play_project_number/locations/global/workloadIdentityPools/espurna-github-$track"
play_repo_id=1485960589

gcloud services enable androidpublisher.googleapis.com iam.googleapis.com \
  iamcredentials.googleapis.com sts.googleapis.com --project="$play_project"
gcloud iam service-accounts create "espurna-play-$track" --project="$play_project"
gcloud iam workload-identity-pools create espurna-github-$track \
  --location=global --project="$play_project"
gcloud iam workload-identity-pools providers create-oidc espurna-play \
  --location=global --project="$play_project" --workload-identity-pool=espurna-github-$track \
  --issuer-uri=https://token.actions.githubusercontent.com \
  --attribute-mapping='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' \
  --attribute-condition="assertion.repository_id == '$play_repo_id' && assertion.event_name == 'release' && assertion.environment == 'play-$track' && assertion.ref.startsWith('refs/tags/v') && assertion.workflow_ref.startsWith('rogerclotet/espurna/.github/workflows/play-store.yml@refs/tags/v')"

gcloud iam service-accounts add-iam-policy-binding "$play_account" --project="$play_project" \
  --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/$play_pool/attribute.repository_id/$play_repo_id"

printf 'PLAY_SERVICE_ACCOUNT=%s\n' "$play_account"
printf 'PLAY_WORKLOAD_IDENTITY_PROVIDER=%s/providers/espurna-play\n' "$play_pool"
```


1. In Play Console → Users and permissions, invite the printed service account. Grant access only to Espurna with **View app information (read-only)** and **Release apps to testing tracks**. Keep production access off.
2. In [GitHub environments](https://github.com/rogerclotet/espurna/settings/environments), create **play-internal**. Restrict deployments to selected tags `v*`. Add the two printed values as environment variables. No Google JSON key is needed. Leave repository variable `PLAY_RELEASE_TRACK` unset for internal testing.
3. After uploading 0.1.0 manually, prepare a GitHub Release description as described below. Publish **v0.1.1** on GitHub from main. A tag push or a draft alone does nothing. Confirm the submit job succeeded and code 2 appears in Internal testing. Verify the Play update preserves your match. If Play still considers the app a draft and only accepts draft releases, use the workflow artifact in the console and finish the required setup there. Do not enable production to resolve a draft error.
4. Avoid simultaneous Console edits. Publishing can submit other queued changes. Check Publishing overview before releases. The workflow stops on an active review or unfinished target rollout. [API setup](https://developers.google.com/android-publisher/getting_started) · [Permissions](https://support.google.com/googleplay/android-developer/answer/9844686) · [Concurrency](https://developers.google.com/android-publisher/concurrency-considerations)

### 3. Submit the first public release in Play Console

1. Complete the [listing, graphics and privacy checklist](../store/play/listing.md). Check that **Production** is available for Espurna. If the Dashboard requires a closed test, add the tested bundle from the library to a closed track, complete the test, and apply for production access. Internal testing does not count. The current requirement for affected personal accounts is at least 12 testers opted in continuously for 14 days. [Production access requirements](https://support.google.com/googleplay/android-developer/answer/14151465)
2. With the listing and App content tasks complete, open **Test and release → Production**. Confirm the countries and regions, create a release, and choose **Add from library**. Select the bundle you tested, such as version `0.1.0` with version code `1`. Reusing the uploaded bundle on another track keeps the same version code. Enter release notes and review the rollout. [Prepare and roll out a release](https://support.google.com/googleplay/android-developer/answer/9859348)
3. Confirm the rollout. If the **Publishing overview** shows changes ready to send for review, send them from that page. Google reviews the release and publishes it after approval. Managed publishing becomes available after the app is live. Keep standard publishing for automatic release of later updates. [Review and publishing controls](https://support.google.com/googleplay/android-developer/answer/9859654)

The first submission can use the bundle CI already built for internal testing. For a new bundle, use a higher GitHub release tag than any already uploaded across all tracks.


### 4. Enable automatic production updates

Repeat step 2’s Cloud commands with `track=production` in the same project. Invite the new account for Espurna with view access and **Release to production, exclude devices, and use Play App Signing**. Create **play-production** with the same tag restriction and its own two printed variables. Leave the internal account in place.

Only after the first public release is live, set [repository Actions variable](https://github.com/rogerclotet/espurna/settings/variables/actions) `PLAY_RELEASE_TRACK` to `production`. Subsequent full GitHub Releases request complete production rollout subject to Play review. Prereleases always use internal. To return to internal for future releases, delete the variable. This cannot undo an existing submission. Use a fresh version and tag for each automated rollout. For identical tested bytes, promote from the Play library.

### Signing reference for a new repository

For a fresh setup only, create a separate **upload key** for Play and store the private keystore and its password somewhere you can recover them. For example, on a machine with a JDK, run the following outside the repo. GitHub will use this key to sign the bundles it sends to Google.

```sh
keytool -genkeypair -v -keystore espurna-play-upload.p12 -storetype PKCS12 \
  -alias espurna-play -keyalg RSA -keysize 2048 -validity 10000
keytool -list -v -keystore espurna-play-upload.p12 -alias espurna-play
```

Record the SHA-256 fingerprint. After the first upload, compare it with **Upload key certificate** in Play Console under App integrity.

### 2. Configure GitHub signing and upload the first bundle

In the repo's **Settings → Environments**, create `play-signing`. Under deployment branches and tags, allow branch `main` and tags matching `v*`.

| Name | Type | Value |
| --- | --- | --- |
| `PLAY_UPLOAD_KEYSTORE_BASE64` | Secret | Base64-encoded upload keystore |
| `PLAY_UPLOAD_STORE_PASSWORD` | Secret | Keystore password |
| `PLAY_UPLOAD_KEY_PASSWORD` | Secret, optional | Private key password when it differs from the keystore password |
| `PLAY_UPLOAD_KEY_ALIAS` | Variable | `espurna-play` for the example key |
| `PLAY_UPLOAD_CERT_SHA256` | Variable | Upload certificate SHA-256 fingerprint, with or without colons |

From the directory where you saved the keystore, you can set the secrets without pasting the credentials into a chat or shell command.

```sh
base64 < espurna-play-upload.p12 | tr -d '\n' |
  gh secret set PLAY_UPLOAD_KEYSTORE_BASE64 --repo rogerclotet/espurna --env play-signing
gh secret set PLAY_UPLOAD_STORE_PASSWORD --repo rogerclotet/espurna --env play-signing
```

## iOS setup

Both iOS jobs use the default toolchain on GitHub’s `xcode-27` runner. Fastlane checks the SDK recorded in the signed IPA before publishing the artifact and again before upload. [Apple requires iOS SDK 27 or later starting April 2027](https://developer.apple.com/news/?id=k1mtkt1k). This build requirement is independent of the minimum iOS version supported by the app.

1. Register the explicit App ID `dev.clotet.espurna` under the Apple Developer team you want to use. Create the Espurna app record in App Store Connect and set the draft version to match the release tag without the v for the first production release. Create or reuse an Apple Distribution certificate. Export it with its private key from Keychain Access as a password-protected `.p12`. Create and download an **App Store Connect** provisioning profile for Espurna that uses that certificate. [App record setup](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app) · [Distribution provisioning](https://developer.apple.com/help/account/provisioning-profiles/create-an-app-store-provisioning-profile/)
2. Use the [localized listing and screenshots](../store/apple/listing.md) to complete the first version’s listing and App Review details, including its description, category, age rating, pricing, territories, support and privacy URLs, App Privacy answers, contact details and iPhone and iPad screenshots. Complete applicable account agreements and distribution declarations. Expo writes `ios.config.usesNonExemptEncryption` from `app.json` into the app’s Info.plist. Fastlane verifies the signed IPA declares `ITSAppUsesNonExemptEncryption` as false before upload. Reassess the declaration and update the check if the app or its dependencies change how they use encryption. [App information](https://developer.apple.com/help/app-store-connect/create-an-app-record/view-and-edit-app-information) · [App Privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/) · [Screenshots](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) · [Export compliance](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance)
3. In TestFlight, create an [internal testing group](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-internal-testers/) with automatic distribution enabled and add testers. CI uploads normal builds so the tested build can also be selected for your first public submission. Automatic groups receive production builds too.
4. Configure the GitHub environments below. The signing environment stays named `app-store`. Keep API credentials in the appropriate publishing environment only. Remove old API secrets from the signing environment when migrating. Restrict signing to branch `main` and tags `v*`, and publishing to tags `v*`.

| Environment | Variables | Secrets |
| --- | --- | --- |
| `app-store` | `IOS_TEAM_ID` | `IOS_DISTRIBUTION_P12_BASE64`, `IOS_DISTRIBUTION_P12_PASSWORD`, `IOS_PROVISIONING_PROFILE_BASE64` |
| `app-store-internal` | `ASC_KEY_ID`, `ASC_ISSUER_ID` | `ASC_KEY_BASE64` |
| `app-store-production` | Same names as internal, with a separate key | `ASC_KEY_BASE64` |

Use [App Store Connect team API keys](https://developer.apple.com/help/app-store-connect/get-started/app-store-connect-api/) with Developer access for uploads and App Manager for submission. Team keys cover other apps on the team too. Encode the signing certificate with private key, profile and API key file as single-line Base64. Store the certificate password as plain secret text. Track signing expiry. If Apple still reports Missing Compliance, answer the questions in App Store Connect and rerun the failed submission job. The upload key does not need permission to edit build metadata.

### First iOS release

Follow the [App Store listing and submission walkthrough](../store/apple/first-submission.md) from step 8 for localized copy, screenshots and review.

1. On `main`, manually run **Actions → App Store release** to verify signing. The optional version overrides the checked-in version. This produces the signed `app-store-ipa` artifact without uploading it to Apple.
2. Leave the repository variable `IOS_RELEASE_TRACK` unset or set it to `internal`. Publish a GitHub prerelease with a fresh version on main. Check the processed version and build in TestFlight, including export compliance and internal distribution.
3. Test the build. Select it in App Store Connect for the matching version and [submit the first version manually](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app). No new upload is needed.
4. Once live, configure the production environment and set [Actions repository variable](https://github.com/rogerclotet/espurna/settings/variables/actions) `IOS_RELEASE_TRACK` to `production` for future full releases. Fastlane submits the exact processed build with automatic release after approval. Delete the variable to return to internal for future builds. Existing submissions are unaffected. Avoid rerunning old full workflows after changing tracks.

## Every release after setup

Publish increasing tags in the form `vMAJOR.MINOR.PATCH`. CI sets the Expo version from the tag in its checkout only. The Android APK and AAB use `major × 1,000,000 + minor × 1,000 + patch − 999` so 0.1.0 stays at code 1. For example, v0.1.1 → 2, v0.1.2 → 3 and v0.2.0 → 1001. Minor and patch range from 0 to 999. Avoid leading zeros and suffixes. Use GitHub’s prerelease checkbox for internal builds. Retries reuse the same code. iOS uses the App Store workflow run number as its build number. Each new run increments it, including manual builds. A retry of the same run keeps it.

1. Prepare the [release notes](#release-notes) for the GitHub Release description. The initial App Store version has no What’s New field.
2. Merge to `main`, create a higher tag such as `v0.1.1`, and publish a GitHub Release for it. A draft can be prepared in advance. Publishing triggers both configured tracks independently. The GitHub APK release attaches its download independently.
3. Check both jobs and the consoles for the version and review state. If the API only allows drafts, finish setup and roll out the intended track in Play Console using the signed AAB. Keep testing internal until you choose to launch. [Publish a draft app](https://support.google.com/googleplay/android-developer/answer/9859751)
4. If submission fails after a build was accepted, rerun with the original version and build number once the console issue is resolved. Rerun the failed submission job to reuse the original IPA or AAB artifact. If Apple has a partial draft review submission from a failed run, inspect its items and clear the incomplete draft in App Store Connect before retrying. If the binary changes, reserve a new build identifier and use a new version/tag for a new GitHub Release.

Store review, updated agreements, signing renewals and changes to privacy or compliance still need account-owner attention as they arise.

## Release notes

Play and production iOS releases read the GitHub Release description by tag. Write a short English description or use GitHub’s generated notes. The workflows treat unlabelled text as `en-US`, turn Markdown bullets into plain text and remove standard GitHub PR credits, the contributors section and the full changelog link. Review generated content for technical changes that users don’t need to see.

For localized notes, paste one or more of these sections into the description. Replace the sample text with changes from your release.

```markdown
## ca
Ara pots tirar els daus per decidir qui comença.

## en-US
Roll dice to decide who goes first.

## es-ES
Ahora puedes tirar los dados para decidir quién empieza.
```

With locale headings, only the named sections go to the stores. A section ends at the next level-two heading, so you can append GitHub’s generated changelog below them. Include only languages configured in the stores. Translations are supplied by the release author. The checked-in first-release text is for manual setup only.

Keep each section within 500 UTF-16 code units. Empty, duplicate or oversized notes stop submission. Edit the published GitHub Release description and rerun the failed job to read the corrected text. Editing the description alone does not trigger a new submission.
