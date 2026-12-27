import { expect, test } from "../fixtures/extension.fixture";
import {
  addSiblingSection, loneNudge, offerPage, offers, recycleOffer, surfaces, unaffected
} from "../fixtures/youtube-offers";
import { YouTubeSurfacePage } from "../pages/youtube-surface.page";

for (const { name, path } of surfaces) {
  test(`filters YouTube offers only on the active ${name} surface without treating them as creators`, async ({
    extensionPage: page, extensionStorage
  }, testInfo) => {
    const youtube = new YouTubeSurfacePage(page);
    await youtube.open(offerPage(path), path);
    await expect(youtube.blockButton("video")).toBeVisible();
    for (const selector of offers) await expect(page.locator(selector)).toBeVisible();
    const offerButtons = page.locator(`:is(${offers.join(",")}) .cf-block-button`);
    await expect(offerButtons).toHaveCount(0);
    await youtube.openCreatorMenu("video-menu");
    await page.locator("#offer-menu").click();
    await expect(page.locator(".cf-menu-item")).toHaveCount(0);
    await testInfo.attach("fixture-offers-before", {
      body: await page.screenshot({ fullPage: true }), contentType: "image/png"
    });

    await extensionStorage.set({ cfHideHomePromotions: true });
    for (const selector of offers) await expect(page.locator(selector)).toBeHidden();
    for (const selector of unaffected) await expect(page.locator(selector)).toBeVisible();
    await expect(offerButtons).toHaveCount(0);
    await expect(youtube.blockButton("video")).toBeVisible();
    await testInfo.attach("fixture-offers-hidden", {
      body: await page.screenshot({ fullPage: true }), contentType: "image/png"
    });

    await page.evaluate(recycleOffer);
    await expect(page.locator("#linked .cf-block-button")).toBeVisible();
    await extensionStorage.set({ cfEnabled: false });
    for (const selector of offers) await expect(page.locator(selector)).toBeVisible();
  });
}

test("keeps the only Home nudge visible until a sibling section appears", async ({
  extensionPage: page, extensionStorage
}, testInfo) => {
  await extensionStorage.set({ cfHideHomePromotions: true });
  await new YouTubeSurfacePage(page).open(loneNudge, "/");
  await expect(page.locator("html")).toHaveClass(/cf-hide-home-promotions/);
  const nudge = page.locator("ytd-feed-nudge-renderer");
  await expect(nudge).toBeVisible();
  await testInfo.attach("fixture-lone-nudge", { body: await page.screenshot(), contentType: "image/png" });
  await page.evaluate(addSiblingSection);
  await expect(nudge).toBeHidden();
  await expect(page.locator("#sibling")).toBeVisible();
  await testInfo.attach("fixture-nudge-hidden", { body: await page.screenshot(), contentType: "image/png" });
  await page.locator("#sibling").evaluate((section) => section.remove());
  await expect(nudge).toBeVisible();
});
