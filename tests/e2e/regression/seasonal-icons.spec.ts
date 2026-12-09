import { type Page } from "@playwright/test";
import { expect, test } from "../fixtures/extension.fixture";
import { exerciseToolbarIcons, readBrandArtwork, readBrandDimensions, setCalendarMonth } from "../fixtures/seasonal-icons";
import { channelHeader, creatorCard, shortsViewer, watchOwner } from "../fixtures/youtube-fixtures";
import { OptionsPage } from "../pages/extension-ui.page";
import { YouTubeSurfacePage } from "../pages/youtube-surface.page";

test.beforeEach(async ({ extensionContext }, testInfo) => {
  testInfo.annotations.push({
    type: "browser", description: `Chromium ${extensionContext.browser()!.version()}; offline fixtures and extension pages`
  });
});

async function expectArtwork(page: Page, size: number, christmas: boolean): Promise<void> {
  await expect.poll(() => page.evaluate(readBrandArtwork), { message: "The selected local icon loads at its native size" })
    .toEqual([{ asset: `channelfence-${christmas ? "christmas-" : ""}${size}.png`, loaded: true, visible: true }]);
}

test("loads toolbar artwork through the real browser API across seasonal changes", async ({
  serviceWorker, extensionId
}, testInfo) => {
  // Installation must finish writing defaults before this test changes them.
  await expect.poll(() => serviceWorker.evaluate(() =>
    (globalThis as unknown as { chrome: { storage: { local: {
      get(key: string): Promise<Record<string, unknown>>;
    } } } }).chrome.storage.local.get("cfSeasonalDecorations")))
    .toEqual({ cfSeasonalDecorations: true });
  const results = await serviceWorker.evaluate(exerciseToolbarIcons, false);
  for (const { month, enabled, paths } of results) {
    const suffix = month === 11 && enabled ? "-christmas" : "";
    expect(paths).toEqual(Object.fromEntries([16, 32, 48, 128].map(size =>
      [size, `chrome-extension://${extensionId}/assets/icons/channelfence${suffix}-${size}.png`])));
  }
  await testInfo.attach("toolbar-icon-api-results", {
    body: JSON.stringify(results, null, 2), contentType: "application/json"
  });
});

test("uses December artwork only during December without resizing extension logos", async ({
  extensionPage, extensionId, extensionStorage
}, testInfo) => {
  await extensionStorage.set({ cfSeasonalDecorations: true });
  for (const { name, size, capture } of [
    { name: "popup", size: 48, capture: ".popup__header" },
    { name: "options", size: 128, capture: ".page-header" },
    { name: "welcome", size: 512, capture: ".welcome-hero__icon" }
  ]) {
    await extensionPage.goto(`chrome-extension://${extensionId}/ui/${name}.html`);
    await extensionPage.evaluate(setCalendarMonth, { month: 10 });
    await expectArtwork(extensionPage, size, false);
    const dimensions = await extensionPage.evaluate(readBrandDimensions);
    await extensionPage.evaluate(setCalendarMonth, { month: 11 });
    await expectArtwork(extensionPage, size, true);
    expect(await extensionPage.evaluate(readBrandDimensions)).toEqual(dimensions);
    await testInfo.attach(`${name}-december`, {
      body: await extensionPage.locator(capture).screenshot(), contentType: "image/png"
    });
    await extensionPage.evaluate(setCalendarMonth, { month: 0, event: "visibilitychange" as const });
    await expectArtwork(extensionPage, size, false);
    expect(await extensionPage.evaluate(readBrandDimensions)).toEqual(dimensions);
  }
});

test("persists seasonal opt-out and synchronizes the open popup, settings, and welcome page", async ({
  extensionContext, extensionPage, extensionId, extensionStorage
}) => {
  const options = new OptionsPage(extensionPage, extensionId);
  await options.open();
  await extensionPage.evaluate(setCalendarMonth, { month: 11 });
  await expect(extensionPage.locator("#seasonalDecorationsToggle")).toBeChecked();
  await expectArtwork(extensionPage, 128, true);
  const popup = await extensionContext.newPage();
  const welcome = await extensionContext.newPage();
  await popup.goto(`chrome-extension://${extensionId}/ui/popup.html`);
  await welcome.goto(`chrome-extension://${extensionId}/ui/welcome.html`);
  for (const [page, size] of [[popup, 48], [welcome, 512]] as const) {
    await page.evaluate(setCalendarMonth, { month: 11 });
    await expectArtwork(page, size, true);
  }

  await extensionPage.locator("label:has(#seasonalDecorationsToggle)").click();
  for (const [page, size] of [[extensionPage, 128], [popup, 48], [welcome, 512]] as const) {
    await expectArtwork(page, size, false);
  }
  expect(await extensionStorage.get("cfSeasonalDecorations")).toEqual({ cfSeasonalDecorations: false });
  await options.open();
  await extensionPage.evaluate(setCalendarMonth, { month: 11 });
  await expect(extensionPage.locator("#seasonalDecorationsToggle")).not.toBeChecked();
  await expectArtwork(extensionPage, 128, false);
  await popup.reload();
  await popup.evaluate(setCalendarMonth, { month: 11 });
  await expectArtwork(popup, 48, false);

  await extensionPage.locator("label:has(#seasonalDecorationsToggle)").click();
  for (const [page, size] of [[extensionPage, 128], [popup, 48], [welcome, 512]] as const) {
    await expectArtwork(page, size, true);
  }
  expect(await extensionStorage.get("cfSeasonalDecorations")).toEqual({ cfSeasonalDecorations: true });
  await popup.close();
  await welcome.close();
});

test("updates open YouTube logos without changing control dimensions, inline symbols, or blocked identities", async ({
  extensionContext, extensionPage, extensionStorage
}, testInfo) => {
  const surfaces = [
    { name: "watch", body: watchOwner("Winter Watch", "@winterwatch"), path: "/watch?v=winter", key: "handle:@winterwatch", button: ".cf-channel-header-block" },
    { name: "channel", body: channelHeader("Winter Channel", "@winterchannel"), path: "/@winterchannel", key: "handle:@winterchannel", button: ".cf-channel-header-block" },
    { name: "shorts", body: shortsViewer("Winter Shorts", "@wintershorts"), path: "/shorts/winter", key: "handle:@wintershorts", button: ".cf-shorts-action__button" }
  ];
  const pages: Page[] = [];
  await extensionStorage.set({ cfSeasonalDecorations: true });
  // Content scripts have their own isolated Date realm. Browser assertions use
  // its real local month; explicit month boundaries are covered above and by units.
  for (const surface of surfaces) {
    const page = await extensionContext.newPage();
    pages.push(page);
    await new YouTubeSurfacePage(page).open(surface.body, surface.path);
    await expectArtwork(page, 48, await page.evaluate(() => new Date().getMonth() === 11));
  }
  const feed = new YouTubeSurfacePage(extensionPage);
  await feed.open(creatorCard({ id: "winter-feed", displayName: "Winter Feed", handle: "@winterfeed" }), "/");
  await expect(feed.blockButton("winter-feed")).toHaveText("\u2298");
  await expect(extensionPage.locator("[data-cf-brand-icon]")).toHaveCount(0);
  const dimensions = await Promise.all(pages.map((page) => page.evaluate(readBrandDimensions)));
  const inlineBounds = await feed.blockButton("winter-feed").boundingBox();
  await testInfo.attach("youtube-watch-seasonal", { body: await pages[0].screenshot(), contentType: "image/png" });
  await testInfo.attach("youtube-shorts-seasonal", { body: await pages[2].screenshot(), contentType: "image/png" });

  await extensionStorage.set({ cfSeasonalDecorations: false });
  for (const [index, page] of pages.entries()) {
    await expectArtwork(page, 48, false);
    expect(await page.evaluate(readBrandDimensions)).toEqual(dimensions[index]);
  }
  await expect(feed.blockButton("winter-feed")).toHaveText("\u2298");
  expect(await feed.blockButton("winter-feed").boundingBox()).toEqual(inlineBounds);
  await testInfo.attach("youtube-watch-regular", { body: await pages[0].screenshot(), contentType: "image/png" });
  await extensionStorage.set({ cfSeasonalDecorations: true });
  for (const [index, page] of pages.entries()) {
    await expectArtwork(page, 48, await page.evaluate(() => new Date().getMonth() === 11));
    expect(await page.evaluate(readBrandDimensions)).toEqual(dimensions[index]);
    await page.locator(surfaces[index].button).click();
    await expect.poll(async () => (await extensionStorage.get<{ cfBlockedChannels: Array<{ key: string }> }>("cfBlockedChannels"))
      .cfBlockedChannels.map((entry) => entry.key)).toContain(surfaces[index].key);
  }
  expect((await extensionStorage.get<{ cfBlockedChannels: Array<{ key: string }> }>("cfBlockedChannels"))
    .cfBlockedChannels.map((entry) => entry.key).sort()).toEqual(surfaces.map((surface) => surface.key).sort());
  for (const page of pages) await page.close();
});
