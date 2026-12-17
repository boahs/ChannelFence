import en from "../../../_locales/en/messages.json";
import ko from "../../../_locales/ko/messages.json";
import { expect, test } from "../fixtures/extension.fixture";
import { commentLayoutChecks, expectedCommentLayout } from "../fixtures/comment-layout";
import { expectedHomeMetadata, homeMetadataChecks } from "../fixtures/home-metadata-layout";
import {
  koreanComments, koreanHomeMetadata, koreanManualFeed, koreanManualHandle, koreanManualName, koreanManualUrl
} from "../fixtures/korean-ui";
import { OptionsPage } from "../pages/extension-ui.page";
import { YouTubeSurfacePage } from "../pages/youtube-surface.page";

for (const { browserLocale, youtubeLanguage, messages } of [
  { browserLocale: "ko-KR", youtubeLanguage: "en", messages: ko },
  { browserLocale: "en-US", youtubeLanguage: "ko", messages: en }
]) {
  test.describe(`Korean edges with ${browserLocale} browser and ${youtubeLanguage} YouTube`, () => {
    test.use({ locale: browserLocale });

    test("keeps mixed Hangul and emoji metadata usable in every Home grid size", async ({
      extensionPage, extensionStorage, serviceWorker
    }, testInfo) => {
      expect(await serviceWorker.evaluate<string>("chrome.i18n.getUILanguage()"))
        .toMatch(new RegExp(`^${browserLocale.slice(0, 2)}(?:-|$)`));
      const youtube = new YouTubeSurfacePage(extensionPage);
      await youtube.open(koreanHomeMetadata(), "/", youtubeLanguage);
      for (const size of ["native", "small", "medium", "large"]) {
        await extensionStorage.set({ cfCompactHomeGrid: size !== "native", cfCompactHomeSize: size === "native" ? "medium" : size });
        if (size === "native") await expect(extensionPage.locator("html")).not.toHaveAttribute("data-cf-home-size");
        else await expect(extensionPage.locator("html")).toHaveAttribute("data-cf-home-size", size);
        for (const width of [1536, 390]) {
          await extensionPage.setViewportSize({ width, height: 1100 });
          for (const position of ["before", "after"] as const) {
            await extensionStorage.set({ cfBlockButtonPosition: position });
            await expect(youtube.blockButton("ordinary")).toHaveAttribute("data-cf-position", position);
            await expect.poll(() => extensionPage.evaluate(homeMetadataChecks)).toEqual(expectedHomeMetadata);
          }
          await testInfo.attach(`korean-home-${size}-${width}`, {
            body: await extensionPage.screenshot(), contentType: "image/png"
          });
        }
      }
      await expect(extensionPage.locator("html")).toHaveAttribute("lang", youtubeLanguage);
      const name = await youtube.card("ordinary").locator(".creator-link").innerText();
      await expect(youtube.blockButton("ordinary")).toHaveAttribute("aria-label",
        messages.contentBlockNamed.message.replace("$CREATOR$", name));
      await youtube.blockButton("ordinary").click();
      await expect(youtube.card("ordinary")).toBeHidden();
      await expect(youtube.card("collaboration")).toBeVisible();
      await expect(extensionPage.locator("#cf-toast")).toContainText(
        messages.contentBlocked.message.replace("$CREATOR$", "ordinary0"));
      await extensionPage.getByRole("button", { name: messages.contentUndo.message, exact: true }).click();
      await expect(youtube.card("ordinary")).toBeVisible();
      expect((await extensionStorage.get<{ cfBlockedChannels: unknown[] }>("cfBlockedChannels")).cfBlockedChannels).toEqual([]);
    });

    test("adds a pasted encoded Korean channel URL without duplicating or blocking a same-name creator", async ({
      extensionPage, extensionContext, extensionId, extensionStorage
    }, testInfo) => {
      const feedPage = await extensionContext.newPage();
      const youtube = new YouTubeSurfacePage(feedPage);
      await youtube.open(koreanManualFeed(), "/results?search_query=korean", youtubeLanguage);
      await expect(youtube.blockButton("manual-target")).toBeVisible();
      const options = new OptionsPage(extensionPage, extensionId);
      await options.open();
      await expect(extensionPage.locator("html")).toHaveAttribute("lang", messages.languageCode.message);
      await extensionPage.locator("#manualBlockInput").fill(koreanManualUrl);
      await extensionPage.locator("#manualBlockButton").click();
      await expect(extensionPage.locator("#blockedCount")).toHaveText("1");
      await feedPage.bringToFront();
      await expect(youtube.card("manual-target")).toBeHidden();
      await expect(youtube.card("same-name-other-channel")).toBeVisible();
      await testInfo.attach("korean-manual-block-matching-feed", {
        body: await feedPage.screenshot(), contentType: "image/png"
      });
      await extensionPage.bringToFront();
      await extensionPage.locator("#manualBlockInput").fill(koreanManualHandle);
      await extensionPage.locator("#manualBlockButton").click();
      await expect(extensionPage.locator("#toast")).toHaveText(
        messages.alreadyBlocked.message.replace("$CREATOR$", koreanManualHandle.slice(1)));
      expect((await extensionStorage.get<{ cfBlockedChannels: Array<{ key: string }> }>("cfBlockedChannels"))
        .cfBlockedChannels.map((entry) => entry.key)).toEqual([`handle:${koreanManualHandle}`]);
      await testInfo.attach("korean-manual-block-options", {
        body: await extensionPage.screenshot({ fullPage: true }), contentType: "image/png"
      });
      await extensionPage.locator("#blockList button").click();
      await expect(extensionPage.locator("#blockedCount")).toHaveText("0");
      await feedPage.bringToFront();
      await expect(youtube.card("manual-target")).toBeVisible();
      await expect(youtube.blockButton("manual-target")).toHaveAttribute("aria-label",
        messages.contentBlockNamed.message.replace("$CREATOR$", koreanManualName));
      await expect(feedPage.locator("html")).toHaveAttribute("lang", youtubeLanguage);
      await feedPage.close();
    });
  });
}

test.describe("Korean comment layout", () => {
  test.use({ locale: "ko-KR" });

  test("keeps long Hangul owner replies and edited timestamps readable", async ({ extensionPage, extensionStorage }, testInfo) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(koreanComments(), "/watch?v=korean-comments", "ko");
    for (const width of [960, 390]) {
      await extensionPage.setViewportSize({ width, height: 1100 });
      for (const position of ["before", "after"] as const) {
        await extensionStorage.set({ cfBlockButtonPosition: position });
        await expect.poll(() => extensionPage.evaluate(commentLayoutChecks, { position, direction: "ltr" as const }))
          .toEqual(expectedCommentLayout);
        await testInfo.attach(`korean-comments-${width}-${position}`, {
          body: await extensionPage.screenshot(), contentType: "image/png"
        });
      }
    }
    await youtube.blockButton("longowner").click();
    await expect(youtube.card("longowner")).toBeHidden();
    await expect(youtube.card("ownerreply")).toBeVisible();
    expect((await extensionStorage.get<{ cfBlockedChannels: Array<{ key: string }> }>("cfBlockedChannels"))
      .cfBlockedChannels.map((entry) => entry.key)).toEqual(["handle:@longowner"]);
  });
});
