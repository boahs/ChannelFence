# Firefox build and listing guidance

Use [Firefox Add-ons](https://addons.mozilla.org/addon/channelfence/) for normal installation. This is a draft for firefox and chrome 0.2.18. Package and live validation are pending. Confirm the tested builds and results before submission. Availability depends on each store's review. Both browsers support the same features and eighteen interface languages.

## Build and load

For the 0.2.18 build, extract `ChannelFence-0.2.18-firefox-source.zip` or check out the exact tested commit recorded in `ChannelFence-0.2.18-firefox.zip.validation.txt`. From that source, use Node.js 22.12 or later and run `npm ci`, then `npm run build:firefox`. Building a different checkout uses that checkout's source and manifest version.

- Temporary testing folder: `dist/ChannelFence-0.2.18-firefox/`.
- Unsigned Mozilla upload package: `dist/ChannelFence-0.2.18-firefox.zip`.
- Firefox minimum: 142.0. Desktop only; Android has not been validated.
- Add-on ID: `channelfence@channelfence.app`. This identifies the add-on; it is not a contact email address. Keep it stable for future updates.

In a separate Firefox test profile, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select the generated folder's `manifest.json`. Allow YouTube access if Firefox prompts, then refresh existing YouTube tabs. Temporary add-ons are removed when Firefox closes. After rebuilding, use **Reload** in `about:debugging` and refresh YouTube.

The package keeps the original Chrome manifest and catalogs unchanged. The build applies `manifest.firefox.json` and `scripts/firefox-locales.json`, replaces the Chrome review link with the Firefox Add-ons review link, validates the generated package using Mozilla's linter, and archives only runtime files and the license. No compilation, minification, remote code, or runtime dependencies are added.

## Source package for Mozilla review

The Firefox build preprocesses the manifest, translations, and HTML. Select **Yes** when Mozilla asks whether source code is needed, and attach the matching source archive under its source-code field, separately from the installable Firefox ZIP.

Download the tested Firefox ZIP and its `.validation.txt` record from the successful release package workflow into `dist/`. Create the source archive from the exact commit recorded there, not a moving branch tip:

```powershell
$releaseCommit = (Select-String -LiteralPath dist/ChannelFence-0.2.18-firefox.zip.validation.txt -Pattern '^Commit: ').Line -replace '^Commit: ', ''
git -c core.autocrlf=false archive --format=zip --output=dist/ChannelFence-0.2.18-firefox-source.zip $releaseCommit LICENSE package.json package-lock.json manifest.json manifest.firefox.json scripts/build-firefox.mjs scripts/firefox-locales.json scripts/create-christmas-icons.ps1 src ui _locales 'assets/icons/channelfence-[0-9]*.png' 'assets/icons/channelfence-christmas-*.png' store/firefox.md
```

Reviewer build instructions: extract the source archive, use Node.js 24, and run `npm ci` followed by `npm run build:firefox` from its root. The build downloads the locked developer dependencies and writes `dist/ChannelFence-0.2.18-firefox.zip`. No credentials or private files are required. The release package workflow builds on Ubuntu; its validation record identifies the commit and tested archive. ZIP timestamps may differ when rebuilding, so compare extracted file contents. Include the exact tested commit in the final upload instructions and reviewer notes.

See [Mozilla's source-code submission requirements](https://extensionworkshop.com/documentation/publish/source-code-submission/).

## Validation

`npm run test:unit` checks the shared runtime, both background environments, localization, and Firefox packaging. `npm run typecheck` checks the browser tests. `npm run test:e2e` retains the existing Chromium regressions.

Set `CHANNELFENCE_FIREFOX_PATH` to an installed Firefox executable and run `npm run test:firefox` after building. This suite installs the actual Firefox package into a temporary browser profile and uses intercepted YouTube fixtures. The settings-startup cases separately run the packaged scripts with a controlled storage API to verify delayed and failed initial reads. Reports and screenshots are kept as local test artifacts.

**Firefox regression tests** runs the deterministic scenarios on pull requests, pushes to `main`, and manual requests. **Firefox live YouTube tests** runs daily at 12:17 in `America/New_York` and accepts manual runs. Chromium has a separate live workflow at 00:17 and 12:17 daily. Firefox covers the equivalent Chromium fixture scenarios and live journeys across all 18 languages. CI installs matching signed Firefox language packs and verifies native UI language selection. The Firefox test guide documents privileged file-picker and toolbar-popup checks that still need manual release validation.

For each release, manually check toolbar-popup behavior, automatic browser-language selection, all three compact thumbnail sizes, JSON import/export between Chrome and Firefox, site-access permissions, and representative real Home/search/watch/Shorts pages. Test the signed build's restart/update behavior after Mozilla signs it. The automatic suite and Mozilla validation complement these checks.

For 0.2.18, follow the [patch acceptance checks](submission-checklist.md#patch-acceptance) in both browsers. Include the sidebar shortcut, dismissal controls, trial offers, empty Home prompt, comment replies, and Shorts in repeated package checks. Retain the startup, cancellation, and button contrast regressions. Record live results, retries, and any CAPTCHA redirects separately. Mark checks blocked by a CAPTCHA or unavailable layout as unverified.

## Mozilla data declaration

The Firefox manifest declares required `websiteContent` under `browser_specific_settings.gecko.data_collection_permissions`. Public compact Short URLs are website content that channelfence sends directly to youtube's oEmbed endpoint to identify creators. Lookups can start when a user blocks from a compact card or automatically when the block list is nonempty. Pausing stops new lookups.

Requests omit credentials and the page referrer. channelfence keeps lookup results in memory. firefox may also cache the HTTP response. Settings and the block list stay in local extension storage. The developer receives none of this data. There are no extension analytics or developer servers.

This declaration reflects Mozilla's definition of transmission outside the browser, including data sent to services other than the developer. Do not select "no data transmitted" just because no developer server is involved. `websiteContent` is our classification of the public link payload using Mozilla's taxonomy, subject to Mozilla's review.

References: [built-in data consent](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/), [manifest settings](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings), [porting guide](https://extensionworkshop.com/documentation/develop/porting-a-google-chrome-extension/).

## Listing copy

### Name

ChannelFence

### Summary

Block unwanted youtube creators, hide Shorts, and tidy your Home feed. Free, open source, with no account or tracking.

### Description

channelfence is a free, open-source youtube channel blocker for firefox. Block a creator once and hide their matching content across supported Home feeds, search results, recommendations, Watch Next, Shorts, playlists, comments, and direct pages.

What's new in 0.2.18

- Fixed a missing Block button on redirected channel pages, including Shorts tabs. Saved blocks now apply when youtube confirms the creator, including handles in other writing systems.
- Fixed cases where a menu or Short could still point to the previous creator after you moved on.
- Blocking in two tabs at once now keeps both changes. An old Undo won't remove a newer block.
- Improved button contrast and keyboard focus in light and dark mode.

Features

- Block beside a creator's name or from supported video and compact Shorts menus.
- Restore a missing Liked videos shortcut below Watch later when signed in on desktop. Turn it off in settings.
- After "Not interested" or "Don't recommend channel" on Home, choose whether to block the identified creator.
- Hide supported Premium and Primetime trial offers on Home and in Watch Next with "Hide annoying YouTube features".
- Choose whether inline block buttons appear before or after creator names on supported video cards and comments. Channel headers, menus, and Shorts viewer controls keep their positions.
- Add creators by youtube handle or channel URL.
- Block the current Shorts creator and continue to the next Short.
- Optionally hide Shorts shelves and cards from Home, channel Home, search, and other feeds while keeping channel Shorts tabs and the Shorts viewer available.
- Hide supported sponsored cards on Home separately from promotional banners, Explore more topics, Playables, surveys, and similar Home inserts.
- Choose a compact Home grid with Small, Medium, or Large thumbnails.
- Hide collaboration videos when youtube identifies a creator you have blocked.
- Undo immediately, pause blocking, and manage or back up your block list.
- Optionally show your total saved blocked-creator count on the toolbar icon. This is off by default and is not a count of content hidden on the current page.
- Show December Santa hats on the toolbar, app headers, and supported channel and Shorts controls, with an off switch in Appearance. Inline block symbols keep their usual appearance.
- Use eighteen interface languages, including Arabic with right-to-left layouts. Follow firefox's interface language or choose a language in settings.

Home cleanup and compact grid settings are off by default. channelfence doesn't skip playback ads or sponsored Shorts. Blocking depends on the creator information youtube provides.

No channelfence account, extension analytics, tracking, advertising, remote code, or developer server. Settings and your block list stay in firefox's local extension storage. The sidebar shortcut, appearance settings, and optional toolbar count add no network requests.

If a compact Short omits its creator, channelfence can send its public URL directly to youtube when you block from that card or automatically while you have saved blocks. Requests omit credentials and the page referrer. Lookup results stay in memory.

Source code: https://github.com/boahs/ChannelFence

Website: https://channelfence.app/

What's new: https://channelfence.app/changelog/

Support: https://channelfence.app/support/

Privacy policy: https://channelfence.app/PRIVACY.html

License: MIT

ChannelFence is independent software and is not affiliated with, endorsed by, or sponsored by Mozilla or Google. YouTube is a trademark of Google LLC.

## Release notes for 0.2.18

- Fixed a missing Block button on redirected channel pages, including Shorts tabs. Saved blocks now apply when youtube confirms the creator, including handles in other writing systems.
- Fixed cases where a menu or Short could still point to the previous creator after you moved on.
- Blocking in two tabs at once now keeps both changes. An old Undo won't remove a newer block.
- Improved button contrast and keyboard focus in light and dark mode.

No new permissions. Your settings and block list stay on your device.

## Privacy policy text for Mozilla

channelfence stores settings, creator identifiers, creator names, channel links, and the user's block list in firefox's local extension storage. These records are never transmitted to the developer.

For compact Shorts without a visible creator, channelfence may send the public Short URL directly to youtube's oEmbed endpoint to identify the creator. This can happen when you block from the compact card or automatically when you have saved blocks. Pausing stops new lookups. Requests omit account credentials and the current page referrer. Lookup results stay in memory. firefox may also cache the HTTP response. Blocking from a compact Short saves its public path locally with the creator record.

channelfence makes no requests to a developer-controlled server or a non-youtube service. It has no account system, extension analytics, tracking, advertising, or remote code. It does not sell data or use it for advertising.

Users can inspect, export, import, unblock, or clear blocked creators through settings. Uninstalling the extension removes its local extension storage. Backups saved by the user remain where the user saved them.

Privacy and support questions: https://channelfence.app/support/ or https://github.com/boahs/ChannelFence/issues

## Reviewer notes

channelfence 0.2.18 for desktop firefox

The accompanying ChannelFence-0.2.18-firefox-source.zip contains the matching source. Extract it, use Node.js 24, and run the following commands from its root.

npm ci
npm run build:firefox

The build adapts the manifest, translations and HTML for firefox and writes dist/ChannelFence-0.2.18-firefox.zip. Compare extracted file contents because ZIP timestamps can vary. The extension uses readable JavaScript, HTML and CSS. No minification, credentials or private files are needed.

The MV3 event page now serializes local block-list edits from tabs, the popup and settings. The only API permission remains storage. Content scripts run on www.youtube.com and m.youtube.com. The websiteContent declaration covers public compact Short URLs sent directly to youtube's oEmbed endpoint for creator lookup when a user blocks a compact card or automatically with saved blocks. Requests omit credentials and referrers. No data goes to the developer.

No login is required. Enable "Hide Shorts in feeds" and visit https://www.youtube.com/@minecraft/shorts or another channel's Shorts tab. With the creator allowed, look for the header action and visible Shorts. Block the creator, reload, and confirm the blocked screen appears. Tab to "Unblock and continue" and press Enter. Repeat with a non-English handle. When navigating between channels, a previous creator's header must not be used as an alias for a new channel.

Block different creators in two tabs and check both in Manage block list. Unblock and re-block one creator, then confirm an earlier Undo cannot remove the later block. Check keyboard focus and button contrast in light and dark mode. Existing button position choices remain unchanged.

## Submission

Add the exact commit from the package validation record to the reviewer notes. Choose **On this site** when submitting for a public Mozilla listing. Upload the Firefox ZIP and matching source archive, complete the privacy declaration and listing, and review before final submission. Uploading this source package does not itself make it a signed downloadable release.
