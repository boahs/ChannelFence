# Changelog

<a id="v0-2-18"></a>

## [0.2.18](#v0-2-18) - 2026-12-27

- Fixed a missing Block button on redirected channel pages, including Shorts tabs. Saved blocks now apply when youtube confirms the creator, including handles in other writing systems.
- Fixed cases where a menu or Short could still point to the previous creator after you moved on.
- Blocking in two tabs at once now keeps both changes. An old Undo won't remove a newer block.
- Improved button contrast and keyboard focus in light and dark mode.

No new permissions. Your settings and block list stay on your device.

<details markdown="1">
<summary>Technical details</summary>

- Compare the visible channel handle with the redirected path after decoding and Unicode normalization. Ignore hidden links, conflicting IDs and stale headers during navigation.
- Recheck creator identity before acting on a menu or a Short. Pause video playback if it starts after the blocked screen appears.
- Serialize block-list changes in the extension background and check the saved entry's timestamp before applying Undo.
- Keep keyboard focus within the blocked dialog and preserve the signed-out Home prompt when it is the only recommendation placeholder.

</details>

<a id="v0-2-17-2"></a>

## [0.2.17.2](#v0-2-17-2) - 2026-12-27

- When you sign in on desktop, channelfence restores a missing **Liked videos** shortcut below **Watch later**. It matches the sidebar hover animation and respects reduced motion. You can turn off **Restore Liked videos** in settings.
- Choose **Not interested** or **Don't recommend channel** on a Home video with one identified creator. A separate block button appears below youtube's controls. Only clicking that button adds the creator to your list.
- The block button stays readable in dark mode. On narrow cards, hover over a shortened creator name to see it in full.

<a id="v0-2-17-1"></a>

## [0.2.17.1](#v0-2-17-1) - 2026-12-27

Fixed the dark text and thumb icon on the restored **Liked videos** shortcut in dark mode on desktop firefox.

<a id="v0-2-17"></a>

## [0.2.17](#v0-2-17) - 2026-12-26

Released for desktop firefox. These changes are included in [0.2.17.2](#v0-2-17-2) for chrome.

- Restore a missing **Liked videos** shortcut under **You**, below **Watch later**, when you're signed in on desktop. **Restore Liked videos** is on by default in full settings. Existing shortcuts stay untouched.
- After you choose **Not interested** or **Don't recommend channel** on Home, offer a separate block when the card identifies one creator. Dismissing alone leaves your block list unchanged. youtube's controls still work.
- With **Hide annoying YouTube features** on, hide more Premium and Primetime trial offers on Home and in Watch Next. Recognized offers have no creator buttons even when visible. Keep the prompt when it's the only item on Home.
- Keep other people's comments and replies visible when you block a reply author.
- Stop new compact Shorts creator lookups while paused.
- With **Hide Shorts in feeds** on, keep channel Shorts tabs available after redirects like `/minecraft/shorts`. Apply saved creator blocks when the channel header confirms the matching handle.
- In search, **Hide Shorts in feeds** also hides a duplicate panel card only when the same results identify that video ID as a Short.

No new permissions. Settings and saved blocks stay on your device.

<a id="v0-2-16"></a>

## [0.2.16](#v0-2-16) - 2026-12-15

Released for firefox on December 15, 2026 and chrome on December 16, 2026.

- Improve recovery past already-blocked Shorts when youtube shifts or resets the viewer layout during startup.
- Keep Export, Import and Clear all labels readable when hovering over their buttons in dark mode.
- Improve Clear all label contrast in light mode.

Permissions and data handling are unchanged. Settings and saved blocks are preserved.

<a id="v0-2-15"></a>

## [0.2.15](#v0-2-15) - 2026-12-08

Prepared for Chrome Web Store submission only, pending release validation. Availability follows store review. Firefox remains on 0.2.14; no Firefox submission is planned for this fix.

- Fix the chrome toolbar icon so the December Santa hat appears when Seasonal decorations is enabled, and the regular icon returns when it is disabled.

<details markdown="1">
<summary>Technical details</summary>

- Resolve toolbar icon assets from the extension root before passing them to chrome's action API, avoiding paths relative to the service worker's folder.

There are no new permissions, network requests, remote code or extension analytics in this release. Settings and saved blocks are unchanged.

</details>

<a id="v0-2-14"></a>

## [0.2.14](#v0-2-14) - 2026-12-08

Prepared for submission to the Chrome Web Store and Firefox Add-ons, pending release validation. Availability follows each store's review.

- Add optional December Santa-hat icons to the toolbar, popup, settings, welcome page, channel/video headers and Shorts viewer. Turn off **Seasonal decorations** under Appearance to keep the regular artwork. Inline block symbols and control sizes are unchanged.
- Improve recovery when the next Short becomes available after YouTube consumes the initial automatic Next action, including its newer carousel layout.

<details markdown="1">
<summary>Technical details</summary>

- Seasonal decorations are on by default and follow the device's local calendar. Regular artwork returns outside December when the extension or page next refreshes its icons during normal activity. No polling is needed.
- Translate the seasonal setting into all eighteen supported interface languages.
- Keep Shorts recovery tied to the intended next video, with the existing deadline and cancellation safeguards for navigation and blocking changes.

There are no new permissions, network requests, remote code or extension analytics in this release.

</details>

<a id="v0-2-13"></a>

## [0.2.13](#v0-2-13) - 2026-11-21

Prepared for submission to the Chrome Web Store and Firefox Add-ons. Availability follows each store's review.

- Restore separate creator block buttons and saved-block matching on supported localized collaboration search results and recommendation cards.
- Bring Firefox up to date with improved advancement past already-blocked Shorts while YouTube's viewer is initializing, previously included in Chrome 0.2.12.

<details markdown="1">
<summary>Technical details</summary>

- Recognize native creator fields and verified-badge boundaries across all eighteen supported YouTube languages, while keeping view counts and upload ages out of creator identities.
- Preserve explicit channel links when translated bylines do not expose enough information to identify every collaborator.

There are no new permissions, additional network requests, remote code, or extension analytics in this release.

</details>

<a id="v0-2-12"></a>

## [0.2.12](#v0-2-12) - 2026-11-19

Prepared for Chrome Web Store submission only. Availability follows store review. Firefox store submission is deferred.

- Improve automatic advancement past already-blocked Shorts when YouTube's viewer is still initializing.

<details markdown="1">
<summary>Technical details</summary>

- Restore the originally captured next Short once when YouTube accepts a Next action without moving the viewer.
- Keep the existing ten-second deadline and cancel pending recovery when navigation or blocking state changes.

There are no new permissions, additional network requests, remote code, or extension analytics in this release.

</details>

<a id="v0-2-11"></a>

## [0.2.11](#v0-2-11) - 2026-11-18

Prepared for submission to the Chrome Web Store and Firefox Add-ons. Availability follows each store's review.

- Wait for saved settings before showing blocking controls, preventing an early click from replacing the existing block list while it is still loading.
- Support YouTube's newer Shorts viewer layout, including its block control, creator tracking, and advancement past blocked creators.
- Keep comment author names, channel-owner reply badges, block controls, and timestamps aligned.
- Give Home video statistics room below creator names in both the default and compact grids, keeping views, upload ages, and live viewer counts readable.
- Keep creators separate on supported collaboration cards whose metadata includes views, upload ages, or live viewer counts.

Known issue: on Firefox, opening a Short from an already-blocked creator can occasionally fail to advance automatically. This remains under investigation.

<details markdown="1">
<summary>Technical details and tests</summary>

- Added matching Chrome and Firefox regression coverage for settings startup, the new Shorts layout, comment headers, and Home metadata.
- Corrected a live-test assertion for creator names containing a literal `|` character and synchronized existing checks with completed storage writes and fixture responses.

There are no new permissions, additional network requests, remote code, or extension analytics in this release.

</details>

<a id="v0-2-10"></a>

## [0.2.10](#v0-2-10) - 2026-11-10

Prepared for submission to the Chrome Web Store and Firefox Add-ons. Availability follows each store's review.

- Moved inline block buttons before creator names by default. Choose **Before creator name** or **After creator name** under **Appearance** in settings; the order follows YouTube's reading direction.
- Kept creator names and block buttons inside narrow cards, including compact Home grids.
- Kept a channel's dedicated Shorts tab visible when **Hide Shorts in feeds** is enabled. Shorts shelves on Home, channel Home, and search remain hidden; blocked creators stay blocked.
- Made the toolbar's saved block-list count optional and off by default. Enable **Show blocked-creator count on toolbar icon** in settings to restore it.
- Added the Firefox Add-ons review link to Firefox settings.
- Translated the new settings into all eighteen supported interface languages.

<details markdown="1">
<summary>Technical details and tests</summary>

- Added matching Chrome and Firefox coverage for button placement, compact and narrow cards, right-to-left layouts, collaboration identities, and saved preferences across open tabs.
- Checked placement and creator identity on supported comments and watch recommendations. Channel headers, menus, and Shorts viewer controls keep their existing positions.
- Added channel Shorts checks for handle, channel-ID, and legacy channel URLs, navigation between channel tabs, preference changes, and blocked creators.
- Added checks for the optional toolbar count and browser-specific review links. All eighteen interface-language suites cover the new settings.

There are no new permissions, additional network requests, remote code, or extension analytics in this release.

</details>

<a id="v0-2-9"></a>

## [0.2.9](#v0-2-9) - 2026-11-05

- Fixed creator detection on supported Chinese collaboration cards so identified creators remain separate and individual blocks can hide matching videos.
- Improved advancing past blocked Shorts when YouTube resets its first navigation scroll.
- Fixed the popup extending beyond narrow Firefox windows in right-to-left layouts.

<details markdown="1">
<summary>Technical details and tests</summary>

- Expanded Firefox regression coverage to match Chrome's blocking scenarios, including all eighteen supported interface languages.
- Added checks for Chinese collaboration identities, Shorts scroll recovery, and narrow right-to-left popup layouts.
- Added release checks against the extracted Chrome and Firefox upload ZIPs, with no retries and selected checks repeated three times. The tested archives include separate validation records with their commit and checksum.
- Improved live YouTube diagnostics to distinguish access challenges from blocking failures. Live YouTube checks remain separate from the repeatable package tests.

There are no new permissions, additional network requests, remote code, or extension analytics in this release.

</details>

<a id="v0-2-8"></a>

## [0.2.8](#v0-2-8) - 2026-11-01

- Added Japanese, Brazilian Portuguese, Russian, Spanish, French, German, Simplified Chinese, Traditional Chinese, Hindi, Indonesian, Bengali, Turkish, Vietnamese, Arabic, Italian, and Dutch interfaces alongside English and Korean.
- Translated settings, the popup, onboarding, privacy information, and blocking controls. ChannelFence follows Chrome's interface language by default.
- Added a language choice in settings. Choose any supported language or return to automatic detection, with open ChannelFence controls updating immediately. YouTube keeps its own language setting.
- Kept creator names and block-list backups unchanged, with English as the fallback for untranslated browser languages.
- Fixed long privacy headings overflowing narrow windows.
- Kept long translated Shorts action labels readable by allowing them to wrap without overlapping the next button.
- Fixed low-contrast Shorts controls on light YouTube pages.
- Added right-to-left layouts for Arabic, including mixed-language controls on YouTube and readable creator names and URLs.
- Added an optional control to hide sponsored cards on Home.
- Added **Hide annoying YouTube features** for supported Home inserts: Explore more topics, Playables/game shelves, featured and promotional banners, Premium/Primetime offers, recommendation prompts, and feedback surveys.
- Added an optional compact Home grid with Small, Medium, and Large thumbnail sizes that adapt to the available window width.
- Shortened the popup, kept detailed explanations in settings, and showed thumbnail sizes only when the compact grid is enabled.
- Kept the new Home controls off by default, with locally saved preferences and labels in all eighteen supported languages. Regular recommendations, courses, mixes, and the top category filters remain available; sponsored cards and Shorts have separate controls.

<details markdown="1">
<summary>Technical details and tests</summary>

### Changed

- Added bundled `ja`, `pt_BR`, `ru`, `es`, `fr`, `de`, `zh_CN`, `zh_TW`, `hi`, `id`, `bn`, `tr`, `vi`, `ar`, `it`, and `nl` message catalogs using the existing Chrome localization system.
- Used count-neutral Russian wording where a single plural form would be incorrect.
- Saved the language preference locally and reused bundled catalogs for manual overrides.
- Applied Home appearance preferences locally without changing search information panels or ads during video playback. Compact thumbnail sizes allow up to six, five, or four columns respectively when space permits.

### Tests

- Extended shared browser regressions to all eighteen supported interfaces, including Unicode handles, block and Undo controls, import feedback, privacy links, and narrow layouts.
- Added checks for saved language overrides, switching back to automatic detection, and updates across open extension pages and YouTube controls.
- Added YouTube fixtures for statistics, creator menus, and collaborator identities in each new language.
- Extended live YouTube checks to these languages for channel headers, search results, watch recommendations, compact Shorts, and the Shorts viewer action layout. The checks verify both Chrome's interface language and YouTube's rendered language.
- Attached screenshots of extension pages, blocking controls, and open menus to the browser test reports for visual review.
- Added mixed-direction checks for Arabic ChannelFence on English YouTube and English ChannelFence on Arabic YouTube.
- Checked Shorts text and button contrast when YouTube's theme variables are unavailable.
- Added Home cleanup fixtures for old and modern Explore shelves, Playables, mixed sections, attached surveys, recycled cards, independent preferences, and restoration when paused or navigating away. Matching uses structural markers rather than translated labels.
- Added responsive grid checks for all three thumbnail sizes, legacy rows, blocked-card packing, and full-width shelves.

There are no new permissions, additional external network requests, remote code, or extension analytics in this release. Translations are bundled locally; website and store-listing translations are separate.

</details>

<a id="v0-2-7"></a>

## [0.2.7](#v0-2-7) - 2026-10-30

- Added a Korean interface for settings, the popup, onboarding, privacy information, and blocking controls. English remains the fallback for other browser languages.
- Fixed block buttons incorrectly appearing beside Korean view counts and upload ages.
- Improved creator blocking from menus on Korean YouTube.

<details markdown="1">
<summary>Technical details and tests</summary>

### Changed

- Added bundled English and Korean message catalogs using Chrome's built-in localization. Chrome's interface language selects the translation independently of YouTube's language.
- Preserved creator names, channel identities, and block-list backups without translating them.

### Fixed

- Used YouTube metadata groups and menu containers to identify statistics and menu controls without depending on their English labels.
- Cleared stale menu context when a card has no identified creator, preventing unrelated or generic creator actions from appearing.

### Tests

- Added Korean interface checks, English fallback checks, and mixed browser/YouTube language coverage.
- Added regression fixtures for Korean, Japanese, and Arabic metadata, plus Unicode creator identities. These checks do not establish full support for those additional interfaces or YouTube locales.
- Added live Korean YouTube checks for channel pages, search results, watch recommendations, and compact Shorts.

There are no new permissions, additional network requests, remote code, or extension analytics in this release. Translations are bundled locally.

</details>

<a id="v0-2-6"></a>

## [0.2.6](#v0-2-6) - 2026-09-30

- Fixed upload ages such as "16h ago" being mistaken for creator names on channel Videos pages.
- Kept real creator controls working beside compact video statistics.

<details markdown="1">
<summary>Technical details and tests</summary>

### Fixed

- Stopped abbreviated upload ages such as `16h ago` and `5d ago` from being mistaken for creator names on channel Videos cards.
- Preserved legitimate avatar and text creator controls beside compact video statistics.

### Tests

- Added browser regressions for compact timestamps and for blocking a real creator beside abbreviated statistics.

Includes the collaboration and feed layout fixes from 0.2.5. The release ZIP now includes the existing MIT license. There are no new permissions, additional network requests, remote code, or analytics in this release.

</details>

<a id="v0-2-5"></a>

## [0.2.5](#v0-2-5) - 2026-09-15

- Fixed empty spaces left by blocked videos in some Home layouts.
- Let remaining videos fill those gaps while keeping their order and full-width shelves in place.

<details markdown="1">
<summary>Technical details and tests</summary>

### Fixed

- Collapsed the enclosing grid tile when a blocked video's inner card is hidden, removing the empty tile left in some Home layouts.
- Allowed remaining video cards to fill gaps across fixed Home rows while preserving their order and full-width shelf boundaries.

### Tests

- Added browser checks of actual card positions after blocking, Undo, pause/resume, collaboration label updates, and reused cards, including feeds with a full-width shelf.

Includes the collaboration matching fixes from 0.2.4. There are no new permissions, additional network requests, remote code, or analytics in this release.

</details>

<a id="v0-2-4"></a>

## [0.2.4](#v0-2-4) - 2026-09-15

- Improved blocking for videos with multiple creators, including some bylines without channel links.
- Kept collaborators with different channel links separate even when their names match.
- Preserved existing individual blocks. If YouTube only shows "A and 2 more," unnamed collaborators still cannot be identified from that count alone.

<details markdown="1">
<summary>Technical details and tests</summary>

### Fixed

- Recognized individual creator names in combined collaboration bylines, including two- and three-creator cards without channel links, so existing individual blocks can hide matching collaborations.
- Stopped treating summary text such as `Business Insider and 2 more` as a single creator; used fuller creator labels when YouTube exposes them.
- Kept collaborators with separate channel links distinct even when their display names match.
- Kept shared-byline controls bound to the selected collaborator and refreshed enclosing feed cards when YouTube reuses their metadata.

### Changed

- Documented collaboration matching limits and Chrome Canary testing before Web Store upload. When YouTube exposes only `A and 2 more`, only A can match; unnamed collaborators cannot be inferred from the count.
- Preserved existing individual block entries. Older combined-name entries can be removed manually and the named creator blocked from their channel page if needed.

### Tests

- Added 19 browser regressions for collaboration matching, individual inline/menu actions, collapsed and full labels, same-named channels, card reuse, and Undo.

There are no new permissions, no additional network requests, no remote code, and no analytics in this release.

</details>

<a id="v0-2-3"></a>

## [0.2.3](#v0-2-3) - 2026-09-03

- Made popup footer links easier to read in light and dark themes.
- Added an optional Chrome Web Store review link in settings.

<details markdown="1">
<summary>Technical details and tests</summary>

### Changed

- Improved the popup footer-link contrast in both light and dark themes.
- Added an optional link in settings for users who want to leave an honest Chrome Web Store review.

### Tests

- Added extension UI coverage for the Chrome Web Store review link.

There are no new permissions, no remote code, and no analytics in this release.

</details>

<a id="v0-2-2"></a>

## [0.2.2](#v0-2-2) - 2026-08-29

- Fixed unexpected returns to Home, double advances, and repeated navigation while blocking Shorts.
- Used stable YouTube handles for saved creator labels and kept different channels with matching names separate.
- Made the channel-profile block control easier to recognize.

<details markdown="1">
<summary>Technical details and tests</summary>

### Fixed

- Kept blocked Shorts navigation inside the Shorts viewer instead of returning to Home.
- Prevented stale creator metadata from blocking or advancing the wrong Short during YouTube's client-side navigation.
- Prevented native Next controls and scroll fallback from advancing twice for one blocked Short.
- Kept unresolved or unavailable Shorts routes stable instead of entering repeated navigation loops.
- Stored and displayed handle-backed creators by their stable YouTube handle without the leading `@`, instead of a mutable channel title or unrelated hidden header label such as "Community".
- Prevented matching display names from overriding a different stable channel handle, including collaboration cards.
- Migrated older handle-backed entries with title-based labels during extension startup or update, and retained current public titles only as non-visible fallbacks for linkless cards.

### Changed

- Replaced the subtle channel-profile header symbol with the larger ChannelFence icon.
- Updated the extension homepage to `https://channelfence.app/`.

### Tests

- Added deterministic coverage for slow Shorts controls, stale renderers, unresolved owners, canonical route changes, and double-advance races.
- Added live YouTube coverage for opening a pre-blocked Short without returning Home.
- Added deterministic and live coverage for canonical handle labels, legacy-label migration, and safe linked/linkless collaboration matching, including the real `@rokujones` profile.

There are no new permissions, no remote code, and no analytics in this release.

</details>

<a id="v0-2-1"></a>

## [0.2.1](#v0-2-1) - 2026-08-28

- Removed duplicate block controls and improved creator detection as YouTube updates its pages.
- Reduced cases where video statistics were mistaken for creator names.
- Improved handling of large block lists, with faster matching and a searchable, paged settings list.

<details markdown="1">
<summary>Technical details and tests</summary>

The `0.2.1` package was prepared on August 28, 2026.

### Fixed

- Prevented duplicate block controls on channel Home and Videos pages.
- Preserved separate controls for real collaborators while keeping one channel header control.
- Stopped view counts, upload ages, durations, and other metadata from being mistaken for creators.
- Improved creator detection while YouTube hydrates or reuses cards.
- Refreshed channel identity during YouTube's client-side navigation.

### Performance

- Added indexed matching for aliases, creator names, and known Short paths.
- Avoided rebuilding an unchanged block list after storage events.
- Deferred storage-triggered rescans while a YouTube tab is hidden.
- Paged large block lists in settings while keeping the full list searchable.

### Tests

- Added coverage for duplicate controls, channel tabs, collaborations, delayed labels, courses, right-rail cards, sponsored cells, and client-side navigation.
- Added large-list coverage with 500 entries in settings and 1,000 blocked creators in feed matching.

There are no new permissions, no remote code, and no analytics in this release.

</details>
