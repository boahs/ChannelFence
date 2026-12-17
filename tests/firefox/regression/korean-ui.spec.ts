import en from "../../../_locales/en/messages.json";
import ko from "../../../_locales/ko/messages.json";
import { commentLayoutChecks, expectedCommentLayout } from "../../e2e/fixtures/comment-layout";
import { expectedHomeMetadata, homeMetadataChecks } from "../../e2e/fixtures/home-metadata-layout";
import {
  koreanComments, koreanHomeMetadata, koreanManualFeed, koreanManualHandle, koreanManualName, koreanManualUrl
} from "../../e2e/fixtures/korean-ui";
import {
  activateExtensionPage, expect, expectAttribute, expectContainsText, expectText, expectVisible,
  openFixture, openOptions, test
} from "../extension.fixture";
import { captureExtensionDom, expectNativeLanguage } from "../locale-checks";

for (const { browserLocale, youtubeLanguage, messages } of [
  { browserLocale: "ko-KR", youtubeLanguage: "en", messages: ko },
  { browserLocale: "en-US", youtubeLanguage: "ko", messages: en }
]) {
  test.describe(`Korean edges with ${browserLocale} browser and ${youtubeLanguage} YouTube`, () => {
    test.use({ browserLocale });

    test("keeps mixed Hangul and emoji metadata usable in every Home grid size", async ({ addon }, testInfo) => {
      await expectNativeLanguage(addon, new RegExp(`^${browserLocale.slice(0, 2)}(?:-|$)`));
      await openFixture(addon.page, koreanHomeMetadata(), "/", youtubeLanguage);
      for (const size of ["native", "small", "medium", "large"]) {
        await addon.setStorage({ cfCompactHomeGrid: size !== "native", cfCompactHomeSize: size === "native" ? "medium" : size });
        if (size === "native") await expect.poll(() => addon.page.$eval("html", (html) => html.hasAttribute("data-cf-home-size"))).toBe(false);
        else await expectAttribute(addon.page, "html", "data-cf-home-size", size);
        for (const width of [1536, 390]) {
          await addon.page.setViewport({ width, height: 1100 });
          for (const position of ["before", "after"] as const) {
            await addon.setStorage({ cfBlockButtonPosition: position });
            await expectAttribute(addon.page, '[data-testid="ordinary"] .cf-block-button', "data-cf-position", position);
            await expect.poll(() => addon.page.evaluate(homeMetadataChecks)).toEqual(expectedHomeMetadata);
          }
          await testInfo.attach(`korean-home-${size}-${width}`, {
            body: Buffer.from(await addon.page.screenshot()), contentType: "image/png"
          });
        }
      }
      await expectAttribute(addon.page, "html", "lang", youtubeLanguage);
      const name = await addon.page.$eval('[data-testid="ordinary"] .creator-link', (link) => (link as HTMLElement).innerText);
      await expectAttribute(addon.page, '[data-testid="ordinary"] .cf-block-button', "aria-label",
        messages.contentBlockNamed.message.replace("$CREATOR$", name));
      await addon.page.locator('[data-testid="ordinary"] .cf-block-button').click();
      await expectVisible(addon.page, '[data-testid="ordinary"]', false);
      await expectVisible(addon.page, '[data-testid="collaboration"]');
      await expectContainsText(addon.page, "#cf-toast", messages.contentBlocked.message.replace("$CREATOR$", "ordinary0"));
      await expectText(addon.page, "#cf-toast button", messages.contentUndo.message);
      await addon.page.locator("#cf-toast button").click();
      await expectVisible(addon.page, '[data-testid="ordinary"]');
      expect((await addon.getStorage<{ cfBlockedChannels: unknown[] }>("cfBlockedChannels")).cfBlockedChannels).toEqual([]);
    });

    test("adds a pasted encoded Korean channel URL without duplicating or blocking a same-name creator", async ({ addon }, testInfo) => {
      await openFixture(addon.page, koreanManualFeed(), "/results?search_query=korean", youtubeLanguage);
      await expectVisible(addon.page, '[data-testid="manual-target"] .cf-block-button');
      await openOptions(addon);
      await expectAttribute(addon.ui, "html", "lang", messages.languageCode.message);
      await addon.ui.locator("#manualBlockInput").fill(koreanManualUrl);
      await addon.ui.locator("#manualBlockButton").click();
      await expectText(addon.ui, "#blockedCount", "1");
      await addon.page.bringToFront();
      await expectVisible(addon.page, '[data-testid="manual-target"]', false);
      await expectVisible(addon.page, '[data-testid="same-name-other-channel"]');
      await testInfo.attach("korean-manual-block-matching-feed", {
        body: Buffer.from(await addon.page.screenshot()), contentType: "image/png"
      });
      await activateExtensionPage(addon.ui);
      await addon.ui.locator("#manualBlockInput").fill(koreanManualHandle);
      await addon.ui.locator("#manualBlockButton").click();
      await expectText(addon.ui, "#toast", messages.alreadyBlocked.message.replace("$CREATOR$", koreanManualHandle.slice(1)));
      expect((await addon.getStorage<{ cfBlockedChannels: Array<{ key: string }> }>("cfBlockedChannels"))
        .cfBlockedChannels.map((entry) => entry.key)).toEqual([`handle:${koreanManualHandle}`]);
      await captureExtensionDom(addon.ui, testInfo, "korean-manual-block-options");
      await addon.ui.locator("#blockList button").click();
      await expectText(addon.ui, "#blockedCount", "0");
      await addon.page.bringToFront();
      await expectVisible(addon.page, '[data-testid="manual-target"]');
      await expectAttribute(addon.page, '[data-testid="manual-target"] .cf-block-button', "aria-label",
        messages.contentBlockNamed.message.replace("$CREATOR$", koreanManualName));
      await expectAttribute(addon.page, "html", "lang", youtubeLanguage);
    });
  });
}

test.describe("Korean comment layout", () => {
  test.use({ browserLocale: "ko-KR" });

  test("keeps long Hangul owner replies and edited timestamps readable", async ({ addon }, testInfo) => {
    await openFixture(addon.page, koreanComments(), "/watch?v=korean-comments", "ko");
    for (const width of [960, 390]) {
      await addon.page.setViewport({ width, height: 1100 });
      for (const position of ["before", "after"] as const) {
        await addon.setStorage({ cfBlockButtonPosition: position });
        await expect.poll(() => addon.page.evaluate(commentLayoutChecks, { position, direction: "ltr" as const }))
          .toEqual(expectedCommentLayout);
        await testInfo.attach(`korean-comments-${width}-${position}`, {
          body: Buffer.from(await addon.page.screenshot()), contentType: "image/png"
        });
      }
    }
    await addon.page.locator('[data-testid="longowner"] .cf-block-button').click();
    await expectVisible(addon.page, '[data-testid="longowner"]', false);
    await expectVisible(addon.page, '[data-testid="ownerreply"]');
    expect((await addon.getStorage<{ cfBlockedChannels: Array<{ key: string }> }>("cfBlockedChannels"))
      .cfBlockedChannels.map((entry) => entry.key)).toEqual(["handle:@longowner"]);
  });
});
