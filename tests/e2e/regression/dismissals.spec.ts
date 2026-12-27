import { expect, test } from "../fixtures/extension.fixture";
import {
  dismissalFeed, dismissalLayout, dismissMixedCards, expectedDismissalLayout, longCreator,
  recycleBeforeClick, showDismissals, unsafeDismissals
} from "../fixtures/dismissals";
import { YouTubeSurfacePage } from "../pages/youtube-surface.page";

test("offers a separate block after Home dismissals and preserves YouTube's native actions", async ({
  extensionPage: page, extensionStorage
}, testInfo) => {
  const youtube = new YouTubeSurfacePage(page);
  await youtube.open(dismissalFeed, "/", "es");
  await expect(youtube.blockButton("another-river")).toBeVisible();
  await page.evaluate(showDismissals);
  const modern = page.locator("#modern .cf-dismiss-block");
  const legacy = page.locator("#legacy .cf-dismiss-block");
  await expect(modern).toHaveText("Block River Films");
  await expect(legacy).toHaveText("Block Coast Travel");
  await expect(modern).toHaveAccessibleName("Block River Films with ChannelFence");
  await expect(legacy).toHaveAccessibleName("Block Coast Travel with ChannelFence");
  await expect(page.locator(".cf-dismiss-block")).toHaveCount(2);
  expect(await extensionStorage.get("cfBlockedChannels")).toEqual({ cfBlockedChannels: [] });
  await testInfo.attach("fixture-home-dismissals", { body: await page.screenshot(), contentType: "image/png" });

  await modern.click();
  await expect(youtube.card("another-river")).toBeHidden();
  await expect(youtube.card("same-name")).toBeVisible();
  await expect(page.locator("#feedback")).toBeVisible();
  await expect(modern).toHaveCount(0);
  await page.locator("#cf-toast button").click();
  await expect(youtube.card("another-river")).toBeVisible();
  await expect(modern).toBeVisible();

  await extensionStorage.set({ cfLanguage: "es" });
  await expect(legacy).toHaveText("Bloquear a Coast Travel");
  await expect(legacy).toHaveAccessibleName("Bloquear a Coast Travel con ChannelFence");
  await legacy.click();
  await expect(legacy).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Learn more" })).toBeVisible();
  await expect(page.locator("#native-undo")).toBeVisible();
  expect(await extensionStorage.get("cfBlockedChannels")).toEqual({
    cfBlockedChannels: [expect.objectContaining({ key: "handle:@coast", aliases: ["handle:@coast"] })]
  });
  await testInfo.attach("fixture-home-dismissals-blocked", { body: await page.screenshot(), contentType: "image/png" });
  await page.locator("#cf-toast button").click();
  await expect(legacy).toBeVisible();
  await page.locator("#native-undo").click();
  await expect(legacy).toHaveCount(0);
  await expect(page.locator("#legacy-menu")).toBeVisible();
});

test("keeps the block action below narrow Home notices in both themes", async ({
  extensionPage: page, extensionStorage
}) => {
  const youtube = new YouTubeSurfacePage(page);
  await youtube.open(dismissalFeed.replace("River Films", longCreator), "/");
  await expect(youtube.blockButton("another-river")).toBeVisible();
  await page.evaluate(() => document.documentElement.setAttribute("dark", ""));
  await page.evaluate(showDismissals);
  const button = page.locator("#modern .cf-dismiss-block");
  await expect(button).toHaveCSS("color", "rgb(241, 241, 241)");
  await expect(button).toHaveAttribute("title", `Block ${longCreator} with ChannelFence`);
  await expect.poll(() => page.evaluate(dismissalLayout)).toEqual(expectedDismissalLayout);
  await page.evaluate(() => document.documentElement.removeAttribute("dark"));
  await extensionStorage.set({ cfLanguage: "de" });
  await expect(button).toHaveText(`${longCreator} blockieren`);
  await expect(button).toHaveCSS("color", "rgb(15, 15, 15)");
  await expect.poll(() => page.evaluate(dismissalLayout)).toEqual(expectedDismissalLayout);
});

test("skips promoted, ambiguous, linkless and recycled Home recommendations", async ({ extensionPage: page }) => {
  await new YouTubeSurfacePage(page).open(unsafeDismissals, "/");
  await expect(page.locator("ytd-rich-item-renderer:last-child .cf-block-button")).toBeVisible();
  await page.evaluate(dismissMixedCards);
  await expect(page.locator(".cf-dismiss-block")).toHaveText(["Block Solo"]);
  await expect(page.locator(".cf-dismiss-block")).toHaveAccessibleName("Block Solo with ChannelFence");
  await page.evaluate(() => document.dispatchEvent(new Event("yt-navigate-start")));
  await expect(page.locator(".cf-dismiss-block")).toHaveCount(0);
});

test("rechecks the dismissed creator on click and clears actions when paused", async ({
  extensionPage: page, extensionStorage
}) => {
  const youtube = new YouTubeSurfacePage(page);
  await youtube.open(dismissalFeed, "/");
  await expect(youtube.blockButton("another-river")).toBeVisible();
  await page.evaluate(showDismissals);
  await expect(page.locator(".cf-dismiss-block")).toHaveCount(2);
  await page.evaluate(recycleBeforeClick);
  await expect(page.locator("#legacy .cf-dismiss-block")).toHaveCount(0);
  expect(await extensionStorage.get("cfBlockedChannels")).toEqual({ cfBlockedChannels: [] });
  await extensionStorage.set({ cfEnabled: false });
  await expect(page.locator(".cf-dismiss-block")).toHaveCount(0);
  await expect(page.locator("#native-undo")).toBeVisible();
});
