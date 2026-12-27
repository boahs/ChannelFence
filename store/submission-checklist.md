# Chrome and Firefox submission checklist

Use a fresh checklist for every store update. The items below describe required work, not completed validation. Record the release version, tested commit, workflow run, package checksums, and manual results with that release's artifacts.

The target is **chrome and firefox 0.2.18**. Package and live validation are pending. Confirm the tested packages and results before uploading. Track approval and availability separately for each store. See [firefox.md](firefox.md) for Mozilla's reviewer notes and source-package instructions.

## Patch acceptance

- [ ] Check direct and redirected channel pages with Latin and non-Latin handles, a channel ID and legacy URLs. Verify the saved block survives reload and a stale heading never targets another creator.
- [ ] Block in two tabs and check both entries persist. An earlier Undo should leave a later block intact. Verify a recycled card or menu does not block a previous owner.
- [ ] Check keyboard navigation in the blocked dialog, including Tab, Shift+Tab and Enter, plus button contrast in both themes.

Run the following checks in both browsers. Capture before and after screenshots for visible changes, including the browser version and tested commit. Label fixture and live results separately. Record retries and mark any cases blocked by an unavailable layout or CAPTCHA as unverified.

- [ ] On signed-in desktop youtube, check that a missing Liked videos shortcut appears once under You, below Watch later, and opens `/playlist?list=LL`. Keep any native shortcut, even a collapsed one. Check that no shortcut is added when signed out. Turn off **Restore Liked videos** in full settings and confirm the choice survives a reload and update.
- [ ] Dismiss a Home video with one identifiable creator. Confirm youtube's controls still work and no block is saved until the separate channelfence button is pressed. Try both Undo actions independently. Confirm the option stays off cards with ambiguous or recycled bylines and promotional cards.
- [ ] Keep **Hide annoying YouTube features** off by default. Check that recognized Premium and Primetime trial offers on Home and in Watch Next stay visible without creator buttons. Turn it on and confirm only the supported offers disappear alongside existing Home cleanup. Keep normal recommendations and videos about Premium visible. Preserve the prompt when it is the only item on Home.
- [ ] Block a reply author. Keep a different author's parent comment and unrelated replies visible. Undo the block and confirm the reply returns.
- [ ] With saved blocks, pause before new compact Shorts appear. Check that no new oEmbed requests start. Resume and check creator matching.
- [ ] Enable **Hide Shorts in feeds**. Confirm unblocked channel tabs such as `/minecraft/shorts` still show Shorts. A matching handle in the channel header should trigger a saved block. A mismatched handle should leave the page visible.
- [ ] In search, check that only a panel card with the same video ID as a Short in the current results disappears. Remove that Short or change the panel card to another video and confirm the card returns.
- [ ] Retain the existing Shorts startup and cancellation checks, including a preblocked Short with a 50-entry list after Home and reload. Check export, import and clear all in light and dark mode with hover, keyboard focus and disabled states.

## Future seasonal artwork

- [ ] Before Christmas 2027, rebuild the seasonal icon from the unchanged regular channelfence artwork plus a separate Santa hat layer. Retain editable layers and review small toolbar sizes and larger headers. Apply the approved variant consistently across extension, website and seasonal promotional assets.

## Every release: copy and website updates

- [ ] Update the full Chrome description, its version-specific **What's new** section, and the standalone release notes in [listing.md](listing.md). Provide the final description and release notes for pasting into the Chrome Web Store dashboard wherever requested.
- [ ] For a Firefox submission, update the full Firefox description, version-specific **Release Notes**, reviewer notes, package paths, and source build instructions in [firefox.md](firefox.md). Provide the final description and release notes for pasting into Mozilla's dashboard.
- [ ] Update the root changelog and the website's **What's new** page for the same version. Keep feature guides, download links, and browser-specific wording consistent with the release.
- [ ] Keep prepared/submitted updates distinct from versions already available in each store. Do not claim approval before the relevant store confirms it.
- [ ] Check the listing screenshots and captions still represent current behavior. Replace images when visible features or controls have changed; do not reuse a caption that promises different behavior.
- [ ] Review the small promotional tile and optional marquee image if branding or promotional claims changed.
- [ ] Compare both store descriptions, privacy disclosures, permission explanations, and website copy with the actual package. Preserve the source, support, privacy, and trademark links.

## Package and validation

- [ ] Update the version in the manifests and package metadata. Complete the required review and checks before merging the release changes.
- [ ] Run **Release package checks** on the intended release commit. Confirm the full extracted chrome and firefox package suites and repeated checks pass. Include the changed sidebar, dismissal, offer, reply, and Shorts scenarios in `stability_grep` alongside existing Shorts sequence/carousel safety checks and seasonal icon checks.
- [ ] Run focused live checks for the changed youtube layouts on chrome and firefox, recording what was actually available. Complete a full live-suite check for both browsers before release.
- [ ] Download the matching artifacts for the browser being submitted. Extract the outer GitHub artifact archives and use the **inner ChannelFence ZIPs** for store uploads.
- [ ] Use `ChannelFence-0.2.18.zip` for Chrome and `ChannelFence-0.2.18-firefox.zip` for Firefox. Retain each accompanying `.validation.txt` file and verify its commit and checksum match the package being uploaded.
- [ ] Do not replace a validated ZIP with a later local rebuild. If runtime files or packaging change, validate the replacement package before uploading it.
- [ ] For a Firefox submission, create the matching source ZIP from the exact tested commit using [the Firefox source instructions](firefox.md#source-package-for-mozilla-review). Rebuild from that source archive and compare the extracted runtime files with the tested Firefox ZIP.
- [ ] Confirm self-contained runtime code, the MIT license, all ten regular/Christmas runtime icons, YouTube-only site access, and the narrow `storage` permission are present. Check each upload package and any source archive for accidental development files or credentials.
- [ ] Complete the manual checks below against the extracted release packages in separate test profiles. Record any untested checks explicitly.

## Manual acceptance checks

Run these checks against both browser packages for 0.2.18.

1. Install the extracted Chrome package or load the Firefox package temporarily in a separate test profile. Avoid having another ChannelFence copy active in that profile. Confirm onboarding appears only on first install.
2. On Home, block a creator and confirm matching cards disappear. Use Undo and confirm they return. Repeat with Search, Watch Next/right-rail recommendations, playlists, and comments.
3. Open a blocked creator's channel and a supported direct video URL. Confirm the blocked-page screen appears and playback stops. Unblock from that screen and confirm access returns.
4. Pause blocking from the popup and confirm hidden content returns without deleting the list. Resume and confirm blocks apply again.
5. Add a creator by handle and by channel URL in settings; confirm invalid video URLs are rejected. Export, clear, and re-import a test list, including a backup transferred between Chrome and Firefox.
6. In the Shorts viewer, block the current creator using the inline control and the Short's menu. Confirm the viewer advances without displaying the blocked-page screen. Test supported compact Shorts controls without leaving the feed. In both browsers, also open a preblocked Short directly during initial viewer loading and confirm advancement reaches the intended next Short without skipping an extra video. Check that navigating elsewhere or pausing blocking cancels pending recovery.
7. Enable Hide Shorts in feeds. Confirm Shorts shelves/cards disappear from Home, channel Home, and search. An unblocked channel's dedicated Shorts tab and the Shorts viewer must remain available. Navigate between these pages without a full reload and confirm the setting still applies correctly. Existing creator blocks must still apply.
8. Check each optional Home control independently: sponsored cards, annoying YouTube features, and the compact grid. Check Small, Medium, and Large thumbnails, narrow windows, and restoring the normal layout when disabled or paused. Normal recommendations and their controls should remain usable.
9. Under Appearance in full settings, change the inline block-button position from before to after the creator name. Check supported video cards and comments, including compact cards and both YouTube reading directions. Names can truncate; block buttons should stay visible. Check ordinary comments, nested replies, and channel-owner replies for aligned timestamps and preserved owner badges. On Home, check readable statistics and verified badges in both normal and compact grids. Header, menu, and Shorts viewer controls keep their positions.
10. Confirm the toolbar count is off by default, including when updating a profile with saved blocks. Enable it and check that it shows the total saved blocked-creator count rather than a page count. Add/remove a block, then disable the count again.
11. Check automatic browser-language selection, a manual override, and a representative right-to-left interface. Confirm long labels and the popup remain usable in narrow windows. On Firefox, check that the review link opens Firefox Add-ons.
12. Test collaboration search results and watch recommendations with multiple identified creators, including Spanish YouTube and grouped names beside view counts, upload ages, or live viewer counts. Check the second creator's control as well as the first. Blocking any identified collaborator should hide the card; the saved entry should identify the selected creator, not a combined byline or statistics. Undo should restore the card when no other collaborator is blocked. Do not infer hidden collaborators from an `and 2 more` count alone.
13. Block a Home card and check that videos fill the available grid space. Repeat after refresh, Undo, pause/resume, scrolling, and resizing. Full-width shelves should retain their width and position. Channel video cards that expose only view counts or upload ages should not receive invented creator controls.
14. Confirm browser site-access permissions and toolbar-popup behavior. Refresh YouTube after reloading the extension. A temporary Firefox installation is removed when Firefox closes; test signed Firefox restart/update behavior after Mozilla signs the package.
15. Confirm settings and blocks persist across reloads and, where the installed build supports it, browser restarts. With an existing block list, reload YouTube and block another creator once its control appears; confirm the earlier entries remain saved. Repeat startup with blocking paused and confirm controls stay absent. Inspect the console and Network panel for unexpected errors or non-YouTube requests.

16. Under Appearance, check Seasonal decorations is on by default and can be switched off. During December, verify Santa hats appear on the toolbar, popup/settings/welcome headers, supported watch/channel headers, and the Shorts action. Switch it off with relevant pages open and confirm regular icons return without resizing controls. Confirm inline block symbols stay unchanged and the choice survives reload/update. Check explicit December/non-December boundaries in the fixture suite; outside December, ordinary icons must be used. The setting is translated into all eighteen interface languages.

## Dashboard declarations and submission

- **Single purpose:** ChannelFence gives users local controls to customize youtube by hiding selected creators and optional feed content, adjusting the Home grid, and restoring a missing Liked videos shortcut.
- **Storage permission:** Save settings, appearance preferences, and blocked creators locally.
- **Site access:** Identify creators and modify displayed content only on YouTube pages.
- **Remote code:** No.
- **External network requests:** While blocking is enabled, compact Shorts missing a creator can be checked through youtube's oEmbed endpoint when a user blocks from a card or automatically with saved blocks. Requests omit account credentials and the page referrer. No developer-controlled or non-youtube server is involved.
- **Extension analytics or advertising:** No.
- **Data sale or unrelated transfer:** No.
- **Website content:** Public creator names/identifiers, public channel URLs, and user-selected compact Short paths are processed for blocking. Page structure is read to apply display preferences and identify a missing Liked videos shortcut in a signed-in sidebar. User-selected entries and preferences stay in local extension storage.
- **Web history:** Browsing history is not recorded or retained. A compact Short path is saved only when the user explicitly blocks from that card, as part of the selected creator record.
- **Firefox data declaration:** Keep `websiteContent` for the public compact Short URLs transmitted directly to YouTube. Do not claim that no data leaves the browser merely because none goes to the developer. Use the complete explanation in [firefox.md](firefox.md#mozilla-data-declaration).

- [ ] Confirm the public support and privacy-policy links resolve and are entered correctly in both dashboards. If using a verified website as Chrome's publisher URL, confirm the verification is complete.
- [ ] Paste the full updated description, release notes, and reviewer notes for the browser being submitted. Include the complete copy directly in the consolidated upload instructions. Answer the dashboard's current privacy questions consistently with the implementation and published policy.
- [ ] Upload each tested ZIP to its intended browser store. For Firefox, select **Yes** for source processing and attach its matching source ZIP separately; keep desktop Firefox selected unless Android has separately been validated.
- [ ] For a Firefox submission, add the exact tested source commit to its reviewer notes. Recheck filenames and version numbers before final submission.
- [ ] Record each submission's status. After approval, verify the public listing version and update any website wording that still calls it pending. Validate signed Firefox restart/update behavior and record the result.

## Chrome reviewer notes to paste

channelfence 0.2.18 gives users local controls to filter their youtube feeds. Basic blocking requires no login. Block a creator from a video card or supported menu and use Undo to restore matching cards. The popup can pause blocking or block the current page's identified creator. Manage block list opens full settings for adding creators, changing preferences, and managing backups.

When signed in on desktop, check under You. If Liked videos is missing, look below Watch later for the shortcut. Turn off "Restore Liked videos" in full settings and confirm any native shortcut is untouched.

On a Home video with one identified creator, choose "Not interested" or "Don't recommend channel". Confirm youtube's controls still work and only the separate channelfence button adds a block.

Enable "Hide annoying YouTube features" to hide supported Premium and Primetime trial offers on Home and in Watch Next. With it off, those offers stay visible without creator buttons. Keep the prompt when it's the only item on Home.

Block a reply and check that unrelated comments stay visible. Pause blocking and check that no new compact Shorts lookups start.

Enable "Hide Shorts in feeds". On redirects such as /minecraft/shorts, check the tab stays visible for unblocked creators and a saved block applies once the header confirms the handle. A search panel duplicate should disappear only when its video ID matches a Short in the same results.

Permissions are unchanged. Settings and saved blocks stay local. The only external requests are to youtube's oEmbed endpoint for public compact Short URLs, triggered by a block from a card or automatically with saved blocks. Requests omit credentials and the page referrer. Lookup results stay in memory. Blocking from a compact Short saves its public path locally with the creator record. There is no remote code, extension analytics, or developer server.

The separate [firefox reviewer notes](firefox.md#reviewer-notes) cover the matching 0.2.18 source archive and reproducible build instructions.

## Branding check

- Preserve the approved regular channelfence icon. Add seasonal decorations as separate layers without regenerating, redrawing or recoloring the base artwork.
- Do not use the YouTube play-button logo or a modified/crossed-out version as the extension icon.
- Refer to compatibility in prose and include the Google trademark attribution.
- Use screenshots that accurately demonstrate the extension's current behavior on YouTube.
