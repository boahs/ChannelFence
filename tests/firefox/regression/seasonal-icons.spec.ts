import { type Page } from "puppeteer-core";
import { exerciseToolbarIcons, readBrandArtwork, readBrandDimensions, setCalendarMonth } from "../../e2e/fixtures/seasonal-icons";
import { channelHeader, creatorCard, shortsViewer, watchOwner } from "../../e2e/fixtures/youtube-fixtures";
import {
  activateExtensionPage, expect, expectCount, expectText, openExtensionPage, openExtensionTab,
  openFixture, openOptions, test
} from "../extension.fixture";
import { captureExtensionDom } from "../locale-checks";

test.beforeEach(async ({ addon }, testInfo) => {
  testInfo.annotations.push({
    type: "browser", description: `${await addon.browser.version()}; offline fixtures and extension pages`
  });
});

async function expectArtwork(page: Page, size: number, christmas: boolean): Promise<void> {
  await expect.poll(() => page.evaluate(readBrandArtwork), { message: "The selected local icon loads at its native size" })
    .toEqual([{ asset: `channelfence-${christmas ? "christmas-" : ""}${size}.png`, loaded: true, visible: true }]);
}

test("loads toolbar artwork through the real browser API across seasonal changes", async ({ addon }, testInfo) => {
  const results = await addon.ui.evaluate(exerciseToolbarIcons, true);
  for (const { month, enabled, paths } of results) {
    const suffix = month === 11 && enabled ? "-christmas" : "";
    expect(paths).toEqual(Object.fromEntries([16, 32, 48, 128].map(size =>
      [size, `${addon.origin}/assets/icons/channelfence${suffix}-${size}.png`])));
  }
  await testInfo.attach("toolbar-icon-api-results", {
    body: JSON.stringify(results, null, 2), contentType: "application/json"
  });
});

test("uses December artwork only during December without resizing extension logos", async ({ addon }, testInfo) => {
  await addon.setStorage({ cfSeasonalDecorations: true });
  for (const { name, size } of [
    { name: "popup", size: 48 }, { name: "options", size: 128 }, { name: "welcome", size: 512 }
  ]) {
    await openExtensionPage(addon.ui, `${addon.origin}/ui/${name}.html`);
    await addon.ui.evaluate(setCalendarMonth, { month: 10 });
    await expectArtwork(addon.ui, size, false);
    const dimensions = await addon.ui.evaluate(readBrandDimensions);
    await addon.ui.evaluate(setCalendarMonth, { month: 11 });
    await expectArtwork(addon.ui, size, true);
    expect(await addon.ui.evaluate(readBrandDimensions)).toEqual(dimensions);
    await captureExtensionDom(addon.ui, testInfo, `${name}-december`);
    await addon.ui.evaluate(setCalendarMonth, { month: 0, event: "visibilitychange" as const });
    await expectArtwork(addon.ui, size, false);
    expect(await addon.ui.evaluate(readBrandDimensions)).toEqual(dimensions);
  }
});

test("persists seasonal opt-out and synchronizes the open popup, settings, and welcome page", async ({ addon }) => {
  await openOptions(addon);
  await addon.ui.evaluate(setCalendarMonth, { month: 11 });
  await expect.poll(() => addon.ui.$eval("#seasonalDecorationsToggle", (input) => (input as HTMLInputElement).checked)).toBe(true);
  await expectArtwork(addon.ui, 128, true);
  const popup = await openExtensionTab(addon, "/ui/popup.html");
  const welcome = await openExtensionTab(addon, "/ui/welcome.html");
  for (const [page, size] of [[popup, 48], [welcome, 512]] as const) {
    await page.evaluate(setCalendarMonth, { month: 11 });
    await expectArtwork(page, size, true);
  }

  await activateExtensionPage(addon.ui);
  await addon.ui.locator("label:has(#seasonalDecorationsToggle)").click();
  for (const [page, size] of [[addon.ui, 128], [popup, 48], [welcome, 512]] as const) {
    await expectArtwork(page, size, false);
  }
  expect(await addon.getStorage("cfSeasonalDecorations")).toEqual({ cfSeasonalDecorations: false });
  await openOptions(addon);
  await addon.ui.evaluate(setCalendarMonth, { month: 11 });
  await expect.poll(() => addon.ui.$eval("#seasonalDecorationsToggle", (input) => (input as HTMLInputElement).checked)).toBe(false);
  await expectArtwork(addon.ui, 128, false);
  await openExtensionPage(popup, `${addon.origin}/ui/popup.html`);
  await popup.evaluate(setCalendarMonth, { month: 11 });
  await expectArtwork(popup, 48, false);

  await activateExtensionPage(addon.ui);
  await addon.ui.locator("label:has(#seasonalDecorationsToggle)").click();
  for (const [page, size] of [[addon.ui, 128], [popup, 48], [welcome, 512]] as const) {
    await expectArtwork(page, size, true);
  }
  expect(await addon.getStorage("cfSeasonalDecorations")).toEqual({ cfSeasonalDecorations: true });
  await popup.close();
  await welcome.close();
});

test("updates open YouTube logos without changing control dimensions, inline symbols, or blocked identities", async ({ addon }, testInfo) => {
  const surfaces = [
    { name: "watch", body: watchOwner("Winter Watch", "@winterwatch"), path: "/watch?v=winter", key: "handle:@winterwatch", button: ".cf-channel-header-block" },
    { name: "channel", body: channelHeader("Winter Channel", "@winterchannel"), path: "/@winterchannel", key: "handle:@winterchannel", button: ".cf-channel-header-block" },
    { name: "shorts", body: shortsViewer("Winter Shorts", "@wintershorts"), path: "/shorts/winter", key: "handle:@wintershorts", button: ".cf-shorts-action__button" }
  ];
  const pages: Page[] = [];
  await addon.setStorage({ cfSeasonalDecorations: true });
  // Content scripts have their own isolated Date realm. Browser assertions use
  // its real local month; explicit month boundaries are covered above and by units.
  for (const surface of surfaces) {
    const page = await addon.browser.newPage();
    pages.push(page);
    await openFixture(page, surface.body, surface.path);
    await expectArtwork(page, 48, await page.evaluate(() => new Date().getMonth() === 11));
  }
  await openFixture(addon.page, creatorCard({ id: "winter-feed", displayName: "Winter Feed", handle: "@winterfeed" }), "/");
  const inlineButton = '[data-testid="winter-feed"] .cf-block-button';
  await expectText(addon.page, inlineButton, "\u2298");
  await expectCount(addon.page, "[data-cf-brand-icon]", 0);
  const dimensions = await Promise.all(pages.map((page) => page.evaluate(readBrandDimensions)));
  const inlineBounds = await addon.page.$eval(inlineButton, (button) => button.getBoundingClientRect().toJSON());
  await testInfo.attach("youtube-watch-seasonal", { body: Buffer.from(await pages[0].screenshot()), contentType: "image/png" });
  await testInfo.attach("youtube-shorts-seasonal", { body: Buffer.from(await pages[2].screenshot()), contentType: "image/png" });

  await addon.setStorage({ cfSeasonalDecorations: false });
  for (const [index, page] of pages.entries()) {
    await expectArtwork(page, 48, false);
    expect(await page.evaluate(readBrandDimensions)).toEqual(dimensions[index]);
  }
  await expectText(addon.page, inlineButton, "\u2298");
  expect(await addon.page.$eval(inlineButton, (button) => button.getBoundingClientRect().toJSON())).toEqual(inlineBounds);
  await testInfo.attach("youtube-watch-regular", { body: Buffer.from(await pages[0].screenshot()), contentType: "image/png" });
  await addon.setStorage({ cfSeasonalDecorations: true });
  for (const [index, page] of pages.entries()) {
    await expectArtwork(page, 48, await page.evaluate(() => new Date().getMonth() === 11));
    expect(await page.evaluate(readBrandDimensions)).toEqual(dimensions[index]);
    await page.bringToFront();
    await page.locator(surfaces[index].button).click();
    await expect.poll(async () => (await addon.getStorage<{ cfBlockedChannels: Array<{ key: string }> }>("cfBlockedChannels"))
      .cfBlockedChannels.map((entry) => entry.key)).toContain(surfaces[index].key);
  }
  expect((await addon.getStorage<{ cfBlockedChannels: Array<{ key: string }> }>("cfBlockedChannels"))
    .cfBlockedChannels.map((entry) => entry.key).sort()).toEqual(surfaces.map((surface) => surface.key).sort());
  for (const page of pages) await page.close();
});
