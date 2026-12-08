# Chrome and Firefox submission checklist

Use a fresh checklist for every store update. The items below describe required work, not completed validation. Record the release version, tested commit, workflow run, package checksums, and manual results with that release's artifacts.

Current target: **Chrome 0.2.15 only**. Firefox remains on 0.2.14; do not prepare or upload a new Firefox package for this fix. Its existing listing, reviewer notes, and source-package instructions remain in [firefox.md](firefox.md). Store approval and availability must be confirmed separately for each browser.

This release fixes chrome's toolbar icon asset paths so the December Santa hat and regular icon can load correctly. Check the actual toolbar icon on startup and after changing Seasonal decorations. Preparing these submission materials does not certify the package as release-validated. Record completed validation separately before upload.

## Deferred beyond 0.2.15

Reported 2026-12-04: dark-mode button hover contrast is poor on the manage block list page. "Clear all" shows pale coral text on a pale pink background, and "Export" shows near-white text on a pale background. "Import" shares the export styles. This remains recorded for a future extension release and is not included in 0.2.15.

In `ui/styles.css`, the light-theme `.button--secondary:hover` and `.button--danger:hover` backgrounds override the dark-mode base backgrounds while retaining the dark-mode text colors.

- [ ] Correct the hover contrast, then check normal, hover, keyboard focus and disabled states for export, import and clear all in light and dark mode on chrome and firefox. Enabled labels must remain clearly readable, the destructive action distinguishable, and focus indicators visible. Capture browser screenshots of the corrected states.

## Every release: copy and website updates

- [ ] Update the full Chrome description, its version-specific **What's new** section, and the standalone release notes in [listing.md](listing.md). Provide the final description and release notes for pasting into the Chrome Web Store dashboard wherever requested.
- [ ] For a Firefox submission, update the full Firefox description, version-specific **Release Notes**, reviewer notes, package paths, and source build instructions in [firefox.md](firefox.md). Provide the final description and release notes for pasting into Mozilla's dashboard. Not applicable to this chrome-only 0.2.15 release.
- [ ] Update the root changelog and the website's **What's new** page for the same version. Keep feature guides, download links, and browser-specific wording consistent with the release.
- [ ] Keep prepared/submitted updates distinct from versions already available in each store. Do not claim approval before the relevant store confirms it.
- [ ] Check the listing screenshots and captions still represent current behavior. Replace images when visible features or controls have changed; do not reuse a caption that promises different behavior.
- [ ] Review the small promotional tile and optional marquee image if branding or promotional claims changed.
- [ ] Compare both store descriptions, privacy disclosures, permission explanations, and website copy with the actual package. Preserve the source, support, privacy, and trademark links.

## Package and validation

- [ ] Update the version in the manifests and package metadata. Complete the required review and checks before merging the release changes.
- [ ] Run **Release package checks** on the intended release commit. Confirm the required jobs pass, including the extracted Chrome package regressions and repeated checks. Set `stability_grep` to include `loads toolbar artwork|December artwork|seasonal opt-out|updates open YouTube logos`. Keep the full regression suites as well as these repeated checks. Firefox compatibility checks may still run, but their artifacts are not a Firefox store release.
- [ ] For a release that changes Shorts recovery, run focused live YouTube checks in the affected browsers. Record failures, retries, and repeats separately from deterministic package checks. This toolbar-only fix does not change Shorts recovery.
- [ ] Download the matching artifacts for the browser being submitted. Extract the outer GitHub artifact archives and use the **inner ChannelFence ZIPs** for store uploads.
- [ ] Use `ChannelFence-0.2.15.zip` for Chrome. Retain its accompanying `.validation.txt` file and verify its commit and checksum match the package being uploaded. Do not upload a Firefox package for this release.
- [ ] Do not replace a validated ZIP with a later local rebuild. If runtime files or packaging change, validate the replacement package before uploading it.
- [ ] For a Firefox submission, create the matching source ZIP from the exact tested commit using [the Firefox source instructions](firefox.md#source-package-for-mozilla-review). Rebuild from that source archive and compare the extracted runtime files with the tested Firefox ZIP.
- [ ] Confirm self-contained runtime code, the MIT license, all ten regular/Christmas runtime icons, YouTube-only site access, and the narrow `storage` permission are present. Check each upload package and any source archive for accidental development files or credentials.
- [ ] Complete the manual checks below against the extracted release packages in separate test profiles. Record any untested checks explicitly.

## Manual acceptance checks

Run these checks against the browser being submitted. For 0.2.15, that is chrome only; Firefox-specific and cross-browser transfer steps are not part of this submission.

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

- **Single purpose:** Give users local controls to customize their YouTube feeds by hiding selected creators and optional feed content, and adjusting the Home grid.
- **Storage permission:** Save settings, appearance preferences, and blocked creators locally.
- **Site access:** Identify creators and modify displayed content only on YouTube pages.
- **Remote code:** No.
- **External network requests:** While the block list is not empty, compact Shorts cards that omit their creators can be checked through YouTube's public oEmbed endpoint. Requests omit account credentials and the page referrer. No developer-controlled or non-YouTube server is involved.
- **Extension analytics or advertising:** No.
- **Data sale or unrelated transfer:** No.
- **Website content:** Public creator names/identifiers, public channel URLs, and user-selected compact Short paths are processed for blocking. Page structure is read for selected feed appearance controls. User-selected entries and preferences stay in local extension storage.
- **Web history:** Browsing history is not recorded or retained. A compact Short path is saved only when the user explicitly blocks from that card, as part of the selected creator record.
- **Firefox data declaration:** Keep `websiteContent` for the public compact Short URLs transmitted directly to YouTube. Do not claim that no data leaves the browser merely because none goes to the developer. Use the complete explanation in [firefox.md](firefox.md#mozilla-data-declaration).

- [ ] Confirm the public support and privacy-policy links resolve and are entered correctly in both dashboards. If using a verified website as Chrome's publisher URL, confirm the verification is complete.
- [ ] Paste the full updated description, release notes, and reviewer notes for the browser being submitted. Include the complete copy directly in the consolidated upload instructions. Answer the dashboard's current privacy questions consistently with the implementation and published policy.
- [ ] Upload each tested ZIP to its intended browser store. For Firefox, select **Yes** for source processing and attach its matching source ZIP separately; keep desktop Firefox selected unless Android has separately been validated.
- [ ] For a Firefox submission, add the exact tested source commit to its reviewer notes. Recheck filenames and version numbers before final submission.
- [ ] Record each submission's status. After approval, verify the public listing version and update any website wording that still calls it pending. Validate signed Firefox restart/update behavior and record the result.

## Chrome reviewer notes to paste

channelfence 0.2.15 gives users local controls for hiding selected youtube creators and optional feed content, and adjusting the Home grid. No login is required. On youtube.com, select the channelfence control beside a creator or in a supported video menu, confirm matching content is hidden, and use Undo to restore it. The popup can pause blocking or block the current page's identified creator. Manage block list opens full settings for manually adding creators, changing language and appearance preferences, and importing, exporting, or clearing the local list.

This update fixes chrome's toolbar icon asset paths. During December, confirm the toolbar shows the Santa hat when Seasonal decorations is enabled under Appearance, then switches to the regular icon when the setting is disabled. Check that the selected appearance survives restarting the extension. Settings, saved blocks, and Shorts recovery are unchanged.

Selected toolbar, app-header, channel-header, and Shorts action icons show a Santa hat during December by default. Turn off Seasonal decorations under Appearance to keep the regular icons. The preference persists and is translated into all eighteen interface languages. Outside December, icons are regular. Calendar changes are applied on startup or normal page/tab activity without a polling timer. Inline block symbols and control sizes are unchanged.

While the block list is not empty, compact Shorts that omit their creators can be checked through youtube's oEmbed endpoint. Requests omit account credentials and the page referrer; parsed creator metadata is kept in memory. Explicitly blocking from a compact Short stores that public path locally with the creator record. Appearance settings and the toolbar count add no network requests. Permissions and data handling are unchanged. The extension makes no requests to a developer-controlled or non-youtube server and contains no remote code or extension analytics.

Firefox remains on 0.2.14. The separate [firefox reviewer notes](firefox.md#reviewer-notes) cover that release's source archive and reproducible build instructions; there is no Firefox 0.2.15 submission.

## Branding check

- Do not use the YouTube play-button logo or a modified/crossed-out version as the extension icon.
- Refer to compatibility in prose and include the Google trademark attribution.
- Use screenshots that accurately demonstrate the extension's current behavior on YouTube.
