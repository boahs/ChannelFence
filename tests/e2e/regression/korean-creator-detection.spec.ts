import en from "../../../_locales/en/messages.json";
import ko from "../../../_locales/ko/messages.json";
import { expect, test } from "../fixtures/extension.fixture";
import { koreanMovieCreator, koreanMovieRecommendations, koreanMovieScenarios } from "../fixtures/korean-creators";
import { readNativeLockupCreator } from "../fixtures/native-lockup-creator";
import { YouTubeSurfacePage } from "../pages/youtube-surface.page";

for (const { pageLanguage, uiLanguage } of koreanMovieScenarios) {
  test(`Korean movie creator uses the native ${pageLanguage} avatar with ${uiLanguage} controls`, async ({
    extensionPage, extensionStorage
  }, testInfo) => {
    const messages = uiLanguage === "ko" ? ko : en;
    await extensionStorage.set({ cfLanguage: uiLanguage });
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(koreanMovieRecommendations(pageLanguage), "/watch?v=korean-movie", pageLanguage);
    expect(await youtube.card("movie-one").evaluate(readNativeLockupCreator, {
      creator: "한국채널", goToChannel: "한국채널 채널로 이동"
    })).toBe(koreanMovieCreator);
    await expect(youtube.blockButton("movie-one")).toBeVisible();
    await testInfo.attach("korean-movie-inline", { body: await extensionPage.screenshot(), contentType: "image/png" });
    expect.soft(await youtube.blockButton("movie-one").getAttribute("aria-label"))
      .toBe(messages.contentBlockNamed.message.replace("$CREATOR$", koreanMovieCreator));
    const item = await youtube.openCreatorMenu("movie-one-menu");
    expect.soft(await item.getAttribute("aria-label"))
      .toBe(messages.contentMenuBlockNamed.message.replace("$CREATOR$", koreanMovieCreator));
    await item.click();
    await expect(extensionPage.locator("#cf-toast")).toBeVisible();
    const stored = (await extensionStorage.get<{ cfBlockedChannels: unknown[] }>("cfBlockedChannels")).cfBlockedChannels;
    await testInfo.attach("korean-movie-saved-identity", {
      body: JSON.stringify(stored, null, 2), contentType: "application/json"
    });
    expect(stored).toEqual([expect.objectContaining({
      key: `name:${koreanMovieCreator}`, aliases: [`name:${koreanMovieCreator}`], displayName: koreanMovieCreator
    })]);
    await expect(youtube.card("movie-one")).toBeHidden();
    await expect(youtube.card("movie-two")).toBeHidden();
    await expect(youtube.card("other-movie")).toBeVisible();
  });
}
