# Espurna store releases

Espurna is new to both stores. The Android package name and iOS bundle ID are both `dev.clotet.espurna`. Once setup is complete, publishing a GitHub Release will build and submit Android and iOS independently. This includes publishing a GitHub prerelease. Google and Apple review each submission, then publish it automatically after approval. The existing GitHub APK downloads use their own signing workflow.

## Android first

### 1. Create the Play listing and choose its signing keys

1. Create Espurna in Play Console. Set the default language to English (United States) to match the checked-in release notes, or add notes for your chosen locale. Set pricing and availability. Complete the main listing and App content sections, including the icon, feature graphic, screenshots, support email, privacy policy, data safety, ads declaration, target audience and content rating. Host the privacy policy at a public URL and make it accessible from the app. Review the app and its dependencies before answering privacy questions. [Play Console app content](https://support.google.com/googleplay/android-developer/answer/9859455) · [Data safety requirements](https://support.google.com/googleplay/android-developer/answer/10787469)
2. Let Google generate the **app signing key** when setting up Play App Signing. Uninstall any Espurna APK with the former package name `app.espurna.duel` before installing the new app. Future GitHub APKs use `dev.clotet.espurna`. Switching between those APKs and Play installs requires an uninstall if the two channels use different signing certificates. [Play App Signing](https://developer.android.com/studio/publish/app-signing)
3. Create a separate **upload key** for Play and store the private keystore and its password somewhere you can recover them. For example, on a machine with a JDK, run the following outside the repo. GitHub will use this key to sign the bundles it sends to Google.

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

Once the workflow is on `main`, open **Actions → Google Play release → Run workflow** and select `main`. Download the `play-bundle` artifact and extract `espurna-play.aab`. Upload it in Play Console to Internal testing and install it through the tester opt-in link. Google requires this first console upload to initialize the app for the Publishing API. The workflow verifies the bundle signer, manifest and requested 16 KB package alignment. Use Play Console's App Bundle Explorer to confirm 16 KB support for the delivered build. [Publishing API limits](https://developers.google.com/android-publisher/edits) · [Internal testing](https://support.google.com/googleplay/android-developer/answer/9845334) · [Android page sizes](https://developer.android.com/guide/practices/page-sizes)

### 3. Submit the first public release in Play Console

1. Check that **Production** is available for Espurna. If the Dashboard requires a closed test, add the tested bundle from the library to a closed track, complete the test, and apply for production access. The current requirement for affected personal accounts is at least 12 testers opted in continuously for 14 days. [Production access requirements](https://support.google.com/googleplay/android-developer/answer/14151465)
2. With the listing and App content tasks complete, open **Test and release → Production**. Confirm the countries and regions, create a release, and choose **Add from library**. Select the bundle you tested, such as version `0.1.0` with version code `1`. Reusing the uploaded bundle on another track keeps the same version code. Enter release notes and review the rollout. [Prepare and roll out a release](https://support.google.com/googleplay/android-developer/answer/9859348)
3. Confirm the rollout. If the **Publishing overview** shows changes ready to send for review, send them from that page. Google reviews the release and publishes it after approval. Managed publishing becomes available after the app is live. Keep standard publishing for automatic release of later updates. [Review and publishing controls](https://support.google.com/googleplay/android-developer/answer/9859654)

The first submission can use the bundle CI already built for internal testing. Increase `expo.android.versionCode` for the first automated update. If the first bundle used code `1`, use `2` for the next new bundle.

### 4. Give CI access to the Play API for updates

Use an existing or new Google Cloud project where you can configure IAM. In the following example, replace `your-google-cloud-project-id`. The federation provider accepts requests from the Play workflow on Espurna release tags in the `play-production` environment. Run this with the Google Cloud CLI installed and signed in.

```sh
play_project=your-google-cloud-project-id
play_project_number=$(gcloud projects describe "$play_project" --format='value(projectNumber)')
play_account="espurna-play-ci@$play_project.iam.gserviceaccount.com"
play_pool="projects/$play_project_number/locations/global/workloadIdentityPools/espurna-github"
play_repo_id=$(gh api repos/rogerclotet/espurna --jq .id)

gcloud services enable androidpublisher.googleapis.com iam.googleapis.com \
  iamcredentials.googleapis.com sts.googleapis.com --project="$play_project"
gcloud iam service-accounts create espurna-play-ci --project="$play_project"
gcloud iam workload-identity-pools create espurna-github \
  --location=global --project="$play_project"
gcloud iam workload-identity-pools providers create-oidc espurna-play \
  --location=global --project="$play_project" --workload-identity-pool=espurna-github \
  --issuer-uri=https://token.actions.githubusercontent.com \
  --attribute-mapping='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' \
  --attribute-condition="assertion.repository_id == '$play_repo_id' && assertion.event_name == 'release' && assertion.environment == 'play-production' && assertion.ref.startsWith('refs/tags/v') && assertion.workflow_ref.startsWith('rogerclotet/espurna/.github/workflows/play-store.yml@refs/tags/v')"

gcloud iam service-accounts add-iam-policy-binding "$play_account" --project="$play_project" \
  --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/$play_pool/attribute.repository_id/$play_repo_id"

printf 'PLAY_SERVICE_ACCOUNT=%s\n' "$play_account"
printf 'PLAY_WORKLOAD_IDENTITY_PROVIDER=%s/providers/espurna-play\n' "$play_pool"
```

- In **Play Console → Users and permissions**, invite the service account email. Scope its access to Espurna and grant **View app information (read-only)**, **Release apps to testing tracks** and **Release to production, exclude devices, and use Play App Signing**. The first upload to Internal testing uses your console account.
- In GitHub, create the `play-production` environment, allow tags matching `v*`, and add the two printed values as environment **variables**. The job exchanges GitHub's identity token for a short-lived access token, so there's no Google service account key to create or rotate.
- Check **Publishing overview** before the first production run. Google may send other queued console changes for review with the release. The API job stops if another submission is already in review. Avoid changing the listing in Play Console while CI is submitting. [Play API access](https://developers.google.com/android-publisher/getting_started) · [Play Console permissions](https://support.google.com/googleplay/android-developer/answer/9844686) · [GitHub federation setup](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-google-cloud-platform) · [Play edit concurrency](https://developers.google.com/android-publisher/concurrency-considerations)

## iOS setup

1. Register the explicit App ID `dev.clotet.espurna` under the Apple Developer team you want to use. Create the Espurna app record in App Store Connect and set the draft version to match `expo.version` for the first production release. Create or reuse an Apple Distribution certificate. Export it with its private key from Keychain Access as a password-protected `.p12`. Create and download an **App Store Connect** provisioning profile for Espurna that uses that certificate. [App record setup](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app) · [Distribution provisioning](https://developer.apple.com/help/account/provisioning-profiles/create-an-app-store-provisioning-profile/)
2. Complete the first version's listing and App Review details, including its description, category, age rating, pricing, territories, support and privacy URLs, App Privacy answers, contact details and iPhone and iPad screenshots. Complete applicable account agreements and distribution declarations. For export compliance, verify the built app's use of encryption before setting the CI variable below. If the app requires documentation, handle that in App Store Connect and confirm the declaration is set for the build. [App information](https://developer.apple.com/help/app-store-connect/create-an-app-record/view-and-edit-app-information) · [App Privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/) · [Screenshots](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) · [Export compliance](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance)
3. In **App Store Connect → Users and Access → Integrations**, have the Account Holder request API access if needed. Create a team key with the **App Manager** role. Save its `.p8` when you download it and record the key ID and issuer ID. An App Store Connect team key applies across apps on the team. [App Store Connect API keys](https://developer.apple.com/help/app-store-connect/get-started/app-store-connect-api/)
4. In GitHub, create an `app-store` environment. Allow branch `main` and tags matching `v*`. Add its variables and secrets.

| Name | Type | Value |
| --- | --- | --- |
| `IOS_TEAM_ID` | Variable | The Apple Developer team ID |
| `IOS_DISTRIBUTION_P12_BASE64` | Secret | Base64-encoded distribution certificate and private key |
| `IOS_DISTRIBUTION_P12_PASSWORD` | Secret | Password for the `.p12` |
| `IOS_PROVISIONING_PROFILE_BASE64` | Secret | Base64-encoded App Store Connect provisioning profile |
| `ASC_KEY_ID` | Variable | The App Store Connect API key ID |
| `ASC_ISSUER_ID` | Variable | The App Store Connect issuer ID |
| `ASC_KEY_BASE64` | Secret | Base64-encoded API key `.p8` |
| `IOS_USES_NON_EXEMPT_ENCRYPTION` | Variable, optional | Set to `false` only after confirming the app uses no non-exempt encryption |

Use the same `base64 < FILE | tr -d '\n' | gh secret set NAME --repo rogerclotet/espurna --env app-store` pattern for each credential file. Use `gh secret set IOS_DISTRIBUTION_P12_PASSWORD --repo rogerclotet/espurna --env app-store` for the password prompt. Track certificate and profile expiry and replace the GitHub secrets when renewing.

Once the workflow is on `main`, run **Actions → App Store release → Run workflow** on `main` to verify signing and export. The manual run produces an IPA artifact. The published GitHub Release is what uploads to App Store Connect, waits for Apple to process the exact build, and submits for review with automatic release enabled. [Apple build uploads](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/) · [App Review submission](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app)

## Every release after setup

1. In `app.json`, update `expo.version` and increase the Android `versionCode` and iOS `buildNumber`. Replace the text in [store/release-notes](../store/release-notes) with this release's plain-text notes. Put each locale in a separate file named for its store locale, such as `en-US.txt`. Play allows up to 500 characters per language. The first App Store version has no What's New field.
2. Merge to `main`, create a tag matching `expo.version` such as `v0.1.0`, and publish a GitHub Release for it. A draft can be prepared in advance. Publishing it triggers production review on both platforms. If iOS setup is still in progress when you publish the first Android release, rerun the App Store workflow's failed job after adding the credentials and finishing the listing. The GitHub APK release attaches its download independently.
3. Check both jobs and the consoles for the version and review state. If production is still disabled or the API says Espurna is a draft app that only accepts draft releases, complete the first production rollout in Play Console using the signed AAB. GitHub handles subsequent updates after Play has approved the first release. [Publish a draft app](https://support.google.com/googleplay/android-developer/answer/9859751)
4. If submission fails after a build was accepted, rerun with the original version and build number once the console issue is resolved. On Play, rerun the failed submission job so it reuses the already-built AAB artifact. If Apple has a partial draft review submission from a failed run, inspect its items and clear the incomplete draft in App Store Connect before retrying. If the binary changes, reserve a new build identifier and use a new version/tag for a new GitHub Release.

Store review, updated agreements, signing renewals and changes to privacy or compliance still need account-owner attention as they arise.
