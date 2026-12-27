# ChannelFence Privacy Policy

Effective date: November 1, 2026

Applies to ChannelFence for Chrome and desktop Firefox. Browser references clarified November 8, 2026; data practices are unchanged.

You can use channelfence without creating an account. The extension has no analytics, advertising, or developer-controlled server. It gives you local controls to customize youtube by hiding selected creators and optional feed content and adjusting the Home grid.

## Information ChannelFence processes

channelfence reads creator names and channel links on youtube to show block controls and hide matching content. When you block a creator, it stores the displayed name, public channel identifier or handle, public channel URL, and time of the block. When you block from a compact Short, it also stores the public Short path with the creator record so that card stays hidden after a refresh.

If a compact Short omits the creator, channelfence can look up the creator through YouTube's oEmbed endpoint. This can happen when you block from a compact card, including your first block, or automatically when you have saved blocks. The extension keeps lookup results in memory without adding them to browsing history or extension storage.

channelfence also reads page structure to apply your display preferences locally. Starting with 0.2.17, the optional Liked videos shortcut uses the visible sign-in and sidebar controls on desktop to check whether the link is missing. This check adds no network requests. Pausing also stops new compact Shorts lookups in 0.2.17 and later.

## Storage and transmission

Saved settings include whether channelfence is enabled, the interface language, and your comment, Shorts, sidebar, and Home appearance preferences.

Settings and blocked-creator records stay in your browser's local extension storage and are never transmitted to the developer. Compact Shorts lookups send only public Short URLs to youtube.com for public creator names and channel URLs. Requests omit account credentials and the current page referrer. Your browser may cache the HTTP response. channelfence makes no requests to a developer-controlled server or any non-youtube service. It does not sell data, use data for advertising, or permit humans to read user data.

## Permissions

- **Storage:** saves the enabled state, language, display preferences, and blocked-creator list locally.
- **Access to youtube.com:** identifies creators on youtube pages, adds block controls, hides matching content, and applies your display preferences.
- **Firefox website-content disclosure:** covers the public compact Short URLs sent directly to YouTube for creator lookups. No data is sent to the developer.

## Data control and deletion

You can view, export, unblock, or clear blocked creators from ChannelFence settings. Uninstalling ChannelFence causes your browser to remove the extension’s locally stored data.

## Limited Use

ChannelFence’s use of information is limited to providing and improving its single user-facing purpose. Information is not transferred for advertising, credit decisions, data brokerage, or unrelated purposes.

## Changes

If ChannelFence’s data practices change, this policy and the Chrome Web Store and Firefox Add-ons disclosures will be updated before the changed practice is introduced.

## Contact

For privacy and support questions, contact [@GetChannelFence on X](https://x.com/GetChannelFence) or use the [ChannelFence issue tracker](https://github.com/boahs/ChannelFence/issues).
