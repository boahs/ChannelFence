# Firefox build and listing guidance

Use [Firefox Add-ons](https://addons.mozilla.org/addon/channelfence/) for normal installation. This document prepares the upcoming 0.2.16 patch for firefox alongside chrome 0.2.16. Implementation and release validation are in progress; confirm the final packages and results before submission. Availability will follow each store's review. Firefox shares the Chrome feature set and all eighteen interface languages.

## Build and load

For the 0.2.16 build, extract `ChannelFence-0.2.16-firefox-source.zip` or check out the exact tested commit recorded in `ChannelFence-0.2.16-firefox.zip.validation.txt`. From that source, use Node.js 22.12 or later and run `npm ci`, then `npm run build:firefox`. Building a different checkout uses that checkout's source and manifest version.

- Temporary testing folder: `dist/ChannelFence-0.2.16-firefox/`.
- Unsigned Mozilla upload package: `dist/ChannelFence-0.2.16-firefox.zip`.
- Firefox minimum: 142.0. Desktop only; Android has not been validated.
- Add-on ID: `channelfence@channelfence.app`. This identifies the add-on; it is not a contact email address. Keep it stable for future updates.

In a separate Firefox test profile, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select the generated folder's `manifest.json`. Allow YouTube access if Firefox prompts, then refresh existing YouTube tabs. Temporary add-ons are removed when Firefox closes. After rebuilding, use **Reload** in `about:debugging` and refresh YouTube.

The package keeps the original Chrome manifest and catalogs unchanged. The build applies `manifest.firefox.json` and `scripts/firefox-locales.json`, replaces the Chrome review link with the Firefox Add-ons review link, validates the generated package using Mozilla's linter, and archives only runtime files and the license. No compilation, minification, remote code, or runtime dependencies are added.

## Source package for Mozilla review

The Firefox build preprocesses the manifest, translations, and HTML. Select **Yes** when Mozilla asks whether source code is needed, and attach the matching source archive under its source-code field, separately from the installable Firefox ZIP.

Download the tested Firefox ZIP and its `.validation.txt` record from the successful release package workflow into `dist/`. Create the source archive from the exact commit recorded there, not a moving branch tip:

```powershell
$releaseCommit = (Select-String -LiteralPath dist/ChannelFence-0.2.16-firefox.zip.validation.txt -Pattern '^Commit: ').Line -replace '^Commit: ', ''
git -c core.autocrlf=false archive --format=zip --output=dist/ChannelFence-0.2.16-firefox-source.zip $releaseCommit LICENSE package.json package-lock.json manifest.json manifest.firefox.json scripts/build-firefox.mjs scripts/firefox-locales.json scripts/create-christmas-icons.ps1 src ui _locales 'assets/icons/channelfence-[0-9]*.png' 'assets/icons/channelfence-christmas-*.png' store/firefox.md
```

Reviewer build instructions: extract the source archive, use Node.js 24, and run `npm ci` followed by `npm run build:firefox` from its root. The build downloads the locked developer dependencies and writes `dist/ChannelFence-0.2.16-firefox.zip`. No credentials or private files are required. The release package workflow builds on Ubuntu; its validation record identifies the commit and tested archive. ZIP timestamps may differ when rebuilding, so compare extracted file contents. Include the exact tested commit in the final upload instructions and reviewer notes.

See [Mozilla's source-code submission requirements](https://extensionworkshop.com/documentation/publish/source-code-submission/).

## Validation

`npm run test:unit` checks the shared runtime, both background environments, localization, and Firefox packaging. `npm run typecheck` checks the browser tests. `npm run test:e2e` retains the existing Chromium regressions.

Set `CHANNELFENCE_FIREFOX_PATH` to an installed Firefox executable and run `npm run test:firefox` after building. This suite installs the actual Firefox package into a temporary browser profile and uses intercepted YouTube fixtures. The settings-startup cases separately run the packaged scripts with a controlled storage API to verify delayed and failed initial reads. Reports and screenshots are kept as local test artifacts.

**Firefox regression tests** runs the deterministic scenarios on pull requests, pushes to `main`, and manual requests. **Firefox live YouTube tests** runs daily at 12:17 in `America/New_York` and accepts manual runs. Chromium has a separate live workflow at 00:17 and 12:17 daily. Firefox covers the equivalent Chromium fixture scenarios and live journeys across all 18 languages. CI installs matching signed Firefox language packs and verifies native UI language selection. The Firefox test guide documents privileged file-picker and toolbar-popup checks that still need manual release validation.

For each release, manually check toolbar-popup behavior, automatic browser-language selection, all three compact thumbnail sizes, JSON import/export between Chrome and Firefox, site-access permissions, and representative real Home/search/watch/Shorts pages. Test the signed build's restart/update behavior after Mozilla signs it. The automatic suite and Mozilla validation complement these checks.

For 0.2.16, include the changed Shorts startup layout recovery and button contrast cases in the repeated package checks. Cover a preblocked Short opened directly, navigation from Home, reload, a 50-entry block list, cancellation, and avoiding an extra skip. Check Export, Import and Clear all in normal, hover, keyboard-focus and disabled states in both light and dark mode. Record live Shorts outcomes separately from deterministic fixtures, including failures and retries. A passing fixture does not establish that every live YouTube layout or intermittent startup failure is resolved; CAPTCHA redirects do not validate extension behavior.

## Mozilla data declaration

The Firefox manifest declares required `websiteContent` under `browser_specific_settings.gecko.data_collection_permissions`. Public compact Short links are visible website content that ChannelFence sends directly to YouTube's oEmbed endpoint to identify creators. This can happen while the block list is nonempty, not only when a lookup button is clicked.

The request omits account credentials and the page referrer. ChannelFence keeps parsed creator metadata in memory and does not write it to extension storage. Firefox may also cache the HTTP response. Settings and the block list stay in local extension storage; the developer receives none of this data. There is no extension analytics or developer server.

This declaration reflects Mozilla's definition of transmission outside the browser, including data sent to services other than the developer. Do not select "no data transmitted" just because no developer server is involved. `websiteContent` is our classification of the public link payload using Mozilla's taxonomy, subject to Mozilla's review.

References: [built-in data consent](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/), [manifest settings](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings), [porting guide](https://extensionworkshop.com/documentation/develop/porting-a-google-chrome-extension/).

## Listing copy

### Name

ChannelFence

### Summary

Block unwanted youtube creators, hide Shorts, and tidy your Home feed. Free, open source, with no account or tracking.

### Description

channelfence is a free, open-source youtube channel blocker for firefox. Block a creator once and hide their matching content across supported Home feeds, search results, recommendations, Watch Next, Shorts, playlists, comments, and direct pages.

What's new in 0.2.16:

- Improve recovery past already-blocked Shorts when youtube shifts or resets the viewer layout during startup.
- Keep Export, Import and Clear all labels readable when hovering over their buttons in dark mode.
- Improve Clear all label contrast in light mode.

Features:

- Block beside a creator's name or from supported video and compact Shorts menus.
- Choose whether inline block buttons appear before or after creator names on supported video cards and comments. Channel headers, menus, and Shorts viewer controls keep their positions.
- Add creators by youtube handle or channel URL.
- Block the current Shorts creator and continue to the next Short.
- Optionally hide Shorts shelves and cards from Home, channel Home, search, and other feeds while keeping channel Shorts tabs and the Shorts viewer available.
- Hide supported sponsored cards on Home, promotional banners, Explore more topics, Playables, and similar Home inserts.
- Choose a compact Home grid with Small, Medium, or Large thumbnails.
- Hide collaboration videos when youtube identifies a creator you have blocked.
- Undo immediately, pause blocking, and manage or back up your block list.
- Optionally show your total saved blocked-creator count on the toolbar icon. This is off by default and is not a count of content hidden on the current page.
- Show December Santa hats on the toolbar, app headers, and supported channel and Shorts controls, with an off switch in Appearance. Inline block symbols keep their usual appearance.
- Use eighteen interface languages, including Arabic with right-to-left layouts. Follow firefox's interface language or choose a language in settings.

Home appearance options are off by default. channelfence does not skip ads during video playback or sponsored Shorts. Blocking depends on the creator information youtube exposes.

Appearance preferences and the optional toolbar count are applied locally and make no additional network requests.

No account, extension analytics, tracking, advertising, remote code, or developer-controlled server. Settings and the block list stay in firefox's local extension storage. Compact Shorts creator lookups send public Short URLs directly to youtube, without account credentials or the current page referrer. channelfence keeps parsed creator metadata in memory, without adding it to extension storage.

Source code: https://github.com/boahs/ChannelFence

Website: https://channelfence.app/

What's new: https://channelfence.app/changelog/

Support: https://channelfence.app/support/

Privacy policy: https://channelfence.app/PRIVACY.html

License: MIT

ChannelFence is independent software and is not affiliated with, endorsed by, or sponsored by Mozilla or Google. YouTube is a trademark of Google LLC.

## Release notes for 0.2.16

After release validation, paste this into mozilla's **Release Notes** field for version 0.2.16:

- Improve recovery past already-blocked Shorts when youtube shifts or resets the viewer layout during startup.
- Keep Export, Import and Clear all labels readable when hovering over their buttons in dark mode.
- Improve Clear all label contrast in light mode.

No new permissions or additional network requests. Settings and block lists remain stored locally, with no extension analytics or developer-controlled server.

## Privacy policy text for Mozilla

channelfence stores settings, creator identifiers, creator names, channel links, and the user's block list in firefox's local extension storage. These records are never transmitted to the developer.

When the block list is nonempty, channelfence may send public compact Short URLs directly to youtube's oEmbed endpoint to identify creators and apply blocks. These requests omit account credentials and the current page referrer. channelfence keeps parsed public creator names and channel URLs in memory and does not write them to extension storage. firefox may also cache the HTTP response.

channelfence makes no requests to a developer-controlled server or a non-youtube service. It has no account system, extension analytics, tracking, advertising, or remote code. It does not sell data or use it for advertising.

Users can inspect, export, import, unblock, or clear blocked creators through settings. Uninstalling the extension removes its local extension storage. Backups saved by the user remain where the user saved them.

Privacy and support questions: https://channelfence.app/support/ or https://github.com/boahs/ChannelFence/issues

## Reviewer notes

This is version 0.2.16 of the firefox build of the open-source channelfence extension. The ZIP contains readable JavaScript, HTML, CSS, translations, and icons. Source is at https://github.com/boahs/ChannelFence. The matching source archive is supplied separately with this submission.

To reproduce the submitted firefox package, extract ChannelFence-0.2.16-firefox-source.zip, use Node.js 24, and run `npm ci` followed by `npm run build:firefox` from its root. The build preprocesses the manifest, bundled translations, and HTML for firefox and creates dist/ChannelFence-0.2.16-firefox.zip. No compilation or minification is used. ZIP timestamps may differ; compare extracted file contents. No credentials or private files are needed.

firefox uses an MV3 event page instead of chrome's service worker. Content scripts run only on www.youtube.com and m.youtube.com. The only API permission is storage. The websiteContent declaration covers public compact Short URLs sent to youtube's same-origin oEmbed endpoint. Those requests omit credentials and referrers. No data goes to the developer.

No account is required. Load desktop youtube, use the channelfence control beside a creator or the supported three-dot menu, and confirm matching cards disappear. Use Undo to restore them. Settings also allow manually adding a handle, changing language, and enabling optional Home controls.

For this update, check recovery past already-blocked Shorts when youtube shifts or resets the viewer layout during startup. Confirm it advances to the originally intended next Short once the layout is ready. Check direct navigation, navigation from Home and reload, including with a 50-entry block list. Confirm recovery avoids an extra skip, preserves saved blocks, and stops when the user navigates away, interacts with the viewer, unblocks the creator or pauses blocking.

In dark mode, hover over Export, Import and Clear all in Manage block list and confirm each label remains readable. Check the improved Clear all label contrast in light mode, along with keyboard focus and disabled states in both themes.

During December, selected toolbar, app-header, channel-header, and Shorts action icons show a Santa hat by default. Open Manage block list, then Appearance, and turn off Seasonal decorations. Confirm the regular icons return and the preference persists. The choice is translated into all eighteen interface languages. Outside December, regular icons are used regardless of that preference. Calendar changes are applied on startup or ordinary page/tab activity; there is no seasonal polling timer. Inline block symbols and control sizes are unchanged.

Permissions, network behavior, and data handling are unchanged. The icon assets are packaged locally and add no network requests.

## Submission

Add the exact commit from the package validation record to the reviewer notes. Choose **On this site** when submitting for a public Mozilla listing. Upload the Firefox ZIP and matching source archive, complete the privacy declaration and listing, and review before final submission. Uploading this source package does not itself make it a signed downloadable release.
