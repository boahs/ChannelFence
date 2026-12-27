import {
  expectAttribute, expectCount, expectVisible, openCreatorMenu, openFixture, test
} from "../extension.fixture";
import {
  addSiblingSection, loneNudge, offerPage, offers, recycleOffer, surfaces, unaffected
} from "../../e2e/fixtures/youtube-offers";

for (const { name, path } of surfaces) {
  test(`filters YouTube offers only on the active ${name} surface without treating them as creators`, async ({
    addon
  }, testInfo) => {
    const page = addon.page;
    await openFixture(page, offerPage(path), path);
    await expectVisible(page, '[data-testid="video"] .cf-block-button');
    for (const selector of offers) await expectVisible(page, selector);
    const offerButtons = `:is(${offers.join(",")}) .cf-block-button`;
    await expectCount(page, offerButtons, 0);
    await openCreatorMenu(page, '[data-testid="video-menu"]');
    await page.locator("#offer-menu").click();
    await expectCount(page, ".cf-menu-item", 0);
    await testInfo.attach("fixture-offers-before", {
      body: Buffer.from(await page.screenshot({ fullPage: true })), contentType: "image/png"
    });

    await addon.setStorage({ cfHideHomePromotions: true });
    for (const selector of offers) await expectVisible(page, selector, false);
    for (const selector of unaffected) await expectVisible(page, selector);
    await expectCount(page, offerButtons, 0);
    await expectVisible(page, '[data-testid="video"] .cf-block-button');
    await testInfo.attach("fixture-offers-hidden", {
      body: Buffer.from(await page.screenshot({ fullPage: true })), contentType: "image/png"
    });

    await page.evaluate(recycleOffer);
    await expectVisible(page, "#linked .cf-block-button");
    await addon.setStorage({ cfEnabled: false });
    for (const selector of offers) await expectVisible(page, selector);
  });
}

test("keeps the only Home nudge visible until a sibling section appears", async ({ addon }, testInfo) => {
  const page = addon.page;
  await addon.setStorage({ cfHideHomePromotions: true });
  await openFixture(page, loneNudge);
  await expectAttribute(page, "html", "class", /cf-hide-home-promotions/);
  await expectVisible(page, "ytd-feed-nudge-renderer");
  await testInfo.attach("fixture-lone-nudge", { body: Buffer.from(await page.screenshot()), contentType: "image/png" });
  await page.evaluate(addSiblingSection);
  await expectVisible(page, "ytd-feed-nudge-renderer", false);
  await expectVisible(page, "#sibling");
  await testInfo.attach("fixture-nudge-hidden", { body: Buffer.from(await page.screenshot()), contentType: "image/png" });
  await page.$eval("#sibling", (section) => section.remove());
  await expectVisible(page, "ytd-feed-nudge-renderer");
});
