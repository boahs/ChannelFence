# Chrome Web Store listing copy

Draft for chrome 0.2.17. Package and live validation are pending. Confirm the tested package and results before submission.

## Product name

ChannelFence - YouTube Channel Blocker

## Summary

Block youtube channels and creators across Home, search, recommendations, Shorts, comments, and direct visits.

## Detailed description

channelfence is a free, open-source youtube channel blocker for chrome. Block once to hide a creator across supported Home feeds, search results, recommendations, Watch Next, Shorts, playlists, comments, and direct pages.

What's new in 0.2.17

- When you're signed in on desktop, "Restore Liked videos" adds a missing shortcut under You. It's on by default in full settings.
- Dismiss a Home video and optionally block its creator if only one is identified. Dismissal alone leaves your list unchanged. youtube's controls still work.
- "Hide annoying YouTube features" hides more Premium and Primetime trial offers on Home and in Watch Next. Recognized offers have no creator buttons. A lone Home prompt stays visible.
- Blocking a reply leaves other creators' comments and replies visible.
- Pausing stops new compact Shorts lookups.
- "Hide Shorts in feeds" keeps redirected tabs like /minecraft/shorts available. Saved blocks apply when the header confirms the handle. In search, the setting hides a duplicate panel card only if its video ID matches a Short in the same results.

Features

- Block creators beside their names, from supported video and compact Shorts menus, or by adding a youtube handle or channel URL in settings.
- Place inline block buttons before or after creator names on supported cards and comments. Headers, menus, and Shorts viewer controls keep their positions.
- Block a creator in the Shorts viewer and continue to the next Short.
- Hide Shorts shelves and cards from Home, channel Home, search, and other feeds while keeping the Shorts viewer and channel Shorts tabs available.
- Home has separate, opt-in controls for sponsored cards, annoying features, and a compact grid with three thumbnail sizes. Annoying features include promotional banners, Playables, and Explore more topics. You can hide surveys without losing their videos. These controls leave regular recommendations, courses, mixes, category filters, and search information panels alone. They don't skip playback ads.
- Hide collaborations when youtube identifies a blocked creator. Supported direct visits show a blocked-page screen.
- Undo a block, pause blocking, manage your list, or import or export a private backup.
- Show your total block-list count on the toolbar icon. This is off by default.
- December Santa hats appear on the toolbar, app headers, and supported channel and Shorts controls. Turn them off under Appearance. Inline block symbols stay the same.
- Choose from eighteen languages, including right-to-left Arabic. Follow chrome's language or pick your own. youtube keeps its language setting.

Privacy by design

No channelfence account, extension analytics, tracking, advertising, remote code, or developer server. channelfence uses public creator names, channel identifiers, channel URLs, and compact Short paths you select for blocking. Your settings and block list stay in chrome's local extension storage and are never sent to the developer.

If a compact Short omits its creator, channelfence can send its public URL directly to youtube when you block from that card or automatically while you have saved blocks. Requests omit credentials and the page referrer. Lookup results stay in memory. channelfence only contacts youtube. The sidebar shortcut, appearance settings, and optional toolbar count add no network requests.

channelfence is open-source software released under the MIT License.

Source code:
https://github.com/boahs/ChannelFence

Website:
https://channelfence.app/

What's new:
https://channelfence.app/changelog/

Support and bug reports:
https://channelfence.app/support/

Privacy policy:
https://channelfence.app/PRIVACY.html

ChannelFence is independent software and is not affiliated with, endorsed by, or sponsored by Google LLC.

YouTube is a trademark of Google LLC.

## Release notes for 0.2.17

After validation, use this shorter summary wherever the submission form asks for release notes.

- Restore a missing Liked videos shortcut by default when signed in on desktop.
- Optionally block a single identified creator after dismissing a Home video. Keep youtube's controls.
- Hide more Premium and Primetime trial offers on Home and in Watch Next with "Hide annoying YouTube features". Keep a lone Home prompt visible.
- Keep unrelated comments visible when blocking a reply.
- Stop new compact Shorts lookups while paused.
- When hiding Shorts, keep tabs like /minecraft/shorts available. Apply saved blocks when the header confirms the handle. Hide search panel duplicates only for matching Short IDs in the same results.

No new permissions. Settings and saved blocks stay local.

## Additional fields

- **Homepage URL:** https://channelfence.app/
- **Support URL:** https://channelfence.app/support/
- **Official URL:** Select the verified `channelfence.app` property after the custom domain is live and verified in Search Console.

## Category

Workflow & Planning

## Language

English (United States)

## Single purpose statement

ChannelFence gives users local controls to customize youtube by hiding selected creators and optional feed content, adjusting the Home grid, and restoring a missing Liked videos shortcut.

## Permission justification

### storage

Required to save the enabled state, language, comment and feed preferences, Liked videos shortcut preference, block-button position, toolbar count, seasonal decorations, and blocked creators locally.

### www.youtube.com and m.youtube.com site access

Required to read public creator identifiers and page structure on youtube, display block controls and the blocked-page screen, hide matching content, apply Home settings, filter supported offers in Watch Next, and restore the missing Liked videos shortcut. Compact Shorts without a visible creator can use youtube's public metadata when the user blocks from the card or has saved blocks. The extension requests no access to other sites.

## Privacy practices answers

- **Does the extension collect or use user data?** Yes, conservatively disclose local processing of website content and user-generated block-list selections.
- **Website content:** Public creator display names, public channel handles/identifiers, public channel URLs, and a compact Short path that the user explicitly selects for blocking are processed to provide blocking. Page structure is read to apply display preferences and identify a missing Liked videos shortcut in a signed-in sidebar. User-selected records and settings are stored locally.
- **Web history:** Not collected or recorded. The extension does not maintain browsing history. A compact Short path is saved only when the user explicitly blocks from that card, as part of the selected creator record.
- **Authentication, personal communications, location, financial, health, and personally identifiable information:** Not collected.
- **Data sale:** No.
- **Data use for unrelated purposes:** No.
- **Data use for creditworthiness or lending:** No.
- **Remote transmission:** While blocking is enabled, compact Shorts lookups send public Short URLs only to youtube.com for public creator metadata. Lookups run for a user-selected block or automatically with a nonempty list. Requests omit credentials and the page referrer. Settings and block-list records are never transmitted.

- **Limited Use certification:** Yes. Data use is limited to the extension's disclosed single purpose.

These answers must match the dashboard wording visible at submission time. If Google changes the questionnaire, answer conservatively and keep the dashboard, listing, and privacy policy consistent.

## Suggested screenshot captions

1. Block from a video's menu without opening the creator's channel.
2. One block follows the creator across supported YouTube surfaces.
3. Block a creator while viewing Shorts and continue to the next Short.
4. Hide Shorts in feeds while keeping channel Shorts tabs and the Shorts viewer available.
5. Search, edit, import, or export your private block list.

## Promotional copy

- **Primary headline:** Never see that creator again.
- **Supporting line:** One click. Every supported YouTube surface. Your list stays private.
- **Call to action:** Add to Chrome
