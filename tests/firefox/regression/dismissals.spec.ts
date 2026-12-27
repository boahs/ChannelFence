import { expect, expectCount, expectText, expectVisible, openFixture, test } from "../extension.fixture";
import {
  dismissalFeed, dismissMixedCards, recycleBeforeClick, showDismissals, unsafeDismissals
} from "../../e2e/fixtures/dismissals";

test("offers a separate block after Home dismissals and preserves YouTube's native actions", async ({
  addon
}, testInfo) => {
  const { page } = addon;
  const modern = "#modern .cf-dismiss-block";
  const legacy = "#legacy .cf-dismiss-block";
  const another = '[data-testid="another-river"]';
  await openFixture(page, dismissalFeed, "/", "es");
  await expectVisible(page, another + " .cf-block-button");
  await page.evaluate(showDismissals);
  await expectText(page, modern, "Block River Films with ChannelFence");
  await expectText(page, legacy, "Block Coast Travel with ChannelFence");
  await expectCount(page, ".cf-dismiss-block", 2);
  expect(await addon.getStorage("cfBlockedChannels")).toEqual({ cfBlockedChannels: [] });
  await testInfo.attach("fixture-home-dismissals", {
    body: Buffer.from(await page.screenshot()), contentType: "image/png"
  });

  await page.locator(modern).click();
  await expectVisible(page, another, false);
  await expectVisible(page, '[data-testid="same-name"]');
  await expectVisible(page, "#feedback");
  await expectCount(page, modern, 0);
  await page.locator("#cf-toast button").click();
  await expectVisible(page, another);
  await expectVisible(page, modern);

  await addon.setStorage({ cfLanguage: "es" });
  await expectText(page, legacy, "Bloquear a Coast Travel con ChannelFence");
  await page.locator(legacy).click();
  await expectCount(page, legacy, 0);
  await expectVisible(page, "#legacy a[href^='https://support.google.com/']");
  await expectVisible(page, "#native-undo");
  expect(await addon.getStorage("cfBlockedChannels")).toEqual({
    cfBlockedChannels: [expect.objectContaining({ key: "handle:@coast", aliases: ["handle:@coast"] })]
  });
  await testInfo.attach("fixture-home-dismissals-blocked", {
    body: Buffer.from(await page.screenshot()), contentType: "image/png"
  });
  await page.locator("#cf-toast button").click();
  await expectVisible(page, legacy);
  await page.locator("#native-undo").click();
  await expectCount(page, legacy, 0);
  await expectVisible(page, "#legacy-menu");
});

test("skips promoted, ambiguous, linkless and recycled Home recommendations", async ({ addon }) => {
  const { page } = addon;
  await openFixture(page, unsafeDismissals);
  await expectVisible(page, "ytd-rich-item-renderer:last-child .cf-block-button");
  await page.evaluate(dismissMixedCards);
  await expectText(page, ".cf-dismiss-block", "Block Solo with ChannelFence");
  await expectCount(page, ".cf-dismiss-block", 1);
  await page.evaluate(() => document.dispatchEvent(new Event("yt-navigate-start")));
  await expectCount(page, ".cf-dismiss-block", 0);
});

test("rechecks the dismissed creator on click and clears actions when paused", async ({ addon }) => {
  const { page } = addon;
  await openFixture(page, dismissalFeed);
  await expectVisible(page, '[data-testid="another-river"] .cf-block-button');
  await page.evaluate(showDismissals);
  await expectCount(page, ".cf-dismiss-block", 2);
  await page.evaluate(recycleBeforeClick);
  await expectCount(page, "#legacy .cf-dismiss-block", 0);
  expect(await addon.getStorage("cfBlockedChannels")).toEqual({ cfBlockedChannels: [] });
  await addon.setStorage({ cfEnabled: false });
  await expectCount(page, ".cf-dismiss-block", 0);
  await expectVisible(page, "#native-undo");
});
