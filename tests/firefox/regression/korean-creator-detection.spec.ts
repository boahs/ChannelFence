import en from "../../../_locales/en/messages.json";
import ko from "../../../_locales/ko/messages.json";
import { koreanMovieCreator, koreanMovieRecommendations, koreanMovieScenarios } from "../../e2e/fixtures/korean-creators";
import { readNativeLockupCreator } from "../../e2e/fixtures/native-lockup-creator";
import { expect, expectVisible, openCreatorMenu, openFixture, test } from "../extension.fixture";

for (const { pageLanguage, uiLanguage } of koreanMovieScenarios) {
  test(`Korean movie creator uses the native ${pageLanguage} avatar with ${uiLanguage} controls`, async ({ addon }, testInfo) => {
    const messages = uiLanguage === "ko" ? ko : en;
    await addon.setStorage({ cfLanguage: uiLanguage });
    const page = addon.page;
    await openFixture(page, koreanMovieRecommendations(pageLanguage), "/watch?v=korean-movie", pageLanguage);
    const card = '[data-testid="movie-one"]';
    expect(await page.$eval(card, readNativeLockupCreator, {
      creator: "한국채널", goToChannel: "한국채널 채널로 이동"
    })).toBe(koreanMovieCreator);
    await expectVisible(page, `${card} .cf-block-button`);
    await testInfo.attach("korean-movie-inline", { body: Buffer.from(await page.screenshot()), contentType: "image/png" });
    expect.soft(await page.$eval(`${card} .cf-block-button`, (button) => button.getAttribute("aria-label")))
      .toBe(messages.contentBlockNamed.message.replace("$CREATOR$", koreanMovieCreator));
    await openCreatorMenu(page, '[data-testid="movie-one-menu"]');
    expect.soft(await page.$eval(".cf-menu-item", (item) => item.getAttribute("aria-label")))
      .toBe(messages.contentMenuBlockNamed.message.replace("$CREATOR$", koreanMovieCreator));
    await page.locator(".cf-menu-item").click();
    await expectVisible(page, "#cf-toast");
    const stored = (await addon.getStorage<{ cfBlockedChannels: unknown[] }>("cfBlockedChannels")).cfBlockedChannels;
    await testInfo.attach("korean-movie-saved-identity", {
      body: JSON.stringify(stored, null, 2), contentType: "application/json"
    });
    expect(stored).toEqual([expect.objectContaining({
      key: `name:${koreanMovieCreator}`, aliases: [`name:${koreanMovieCreator}`], displayName: koreanMovieCreator
    })]);
    await expectVisible(page, card, false);
    await expectVisible(page, '[data-testid="movie-two"]', false);
    await expectVisible(page, '[data-testid="other-movie"]');
  });
}
