import { commentLayoutFixture } from "../fixtures/comment-layout";
import { shortsShelf } from "../fixtures/youtube-fixtures";
import { blockedCreator, expect, test } from "../fixtures/extension.fixture";
import { YouTubeSurfacePage } from "../pages/youtube-surface.page";

test.describe.configure({ retries: 0 });

test("clean browsing audit - offline fixture - blocking a reply preserves its parent and sibling", async ({
  extensionPage: page, extensionStorage
}, testInfo) => {
  const youtube = new YouTubeSurfacePage(page);
  await youtube.open(commentLayoutFixture("ltr"), "/watch?v=fixture-video");
  const visibility = () => page.evaluate(() => Object.fromEntries(
    ["parent", "reply", "ownerreply", "regular"].map(id =>
      [id, document.querySelector(`[data-testid="${id}"]`)?.checkVisibility({ checkVisibilityCSS: true })])
  ));
  await expect(youtube.blockButton("ownerreply")).toBeVisible();
  const before = await visibility();
  expect(before).toEqual({ parent: true, reply: true, ownerreply: true, regular: true });
  await testInfo.attach("offline-fixture-before-block", { body: await page.screenshot(), contentType: "image/png" });
  await youtube.blockButton("ownerreply").click();
  await expect(youtube.card("ownerreply")).toBeHidden();
  await testInfo.attach("offline-fixture-after-block", { body: await page.screenshot(), contentType: "image/png" });
  const after = await visibility();
  const { cfBlockedChannels } = await extensionStorage.get<{ cfBlockedChannels: { key: string }[] }>("cfBlockedChannels");
  const keys = cfBlockedChannels.map(entry => entry.key);
  await testInfo.attach("offline-fixture-comments", {
    body: JSON.stringify({ before, after, keys }), contentType: "application/json"
  });
  expect(keys).toEqual(["handle:@ownerreply"]);
  expect(after).toEqual({ ...before, ownerreply: false });
});

test("clean browsing audit - offline fixture - paused filtering skips new Shorts metadata", async ({
  extensionPage: page, extensionStorage
}, testInfo) => {
  const youtube = new YouTubeSurfacePage(page);
  await extensionStorage.set({ cfBlockedChannels: [blockedCreator("@unrelated", "Unrelated")] });
  await youtube.open(commentLayoutFixture("ltr"), "/");
  const urls: string[] = [];
  await page.route("https://www.youtube.com/oembed?**", async route => {
    urls.push(route.request().url());
    await route.fulfill({ json: { author_name: "Allowed", author_url: "https://www.youtube.com/@allowed" } });
  });
  await expect(youtube.blockButton("regular")).toBeVisible();
  await extensionStorage.set({ cfEnabled: false });
  await expect(page.locator(".cf-block-button")).toHaveCount(0);
  expect(urls).toHaveLength(0);

  // A stale hidden class on the last card must be cleared by the paused mutation scan.
  await page.evaluate(html => {
    document.body.insertAdjacentHTML("beforeend", html);
    document.querySelector('[data-testid="regular-video"]')!.classList.add("cf-hidden-by-channelfence");
  }, shortsShelf());
  await expect(youtube.card("regular-video")).toBeVisible();
  await expect(page.locator(".cf-compact-short-pending")).toHaveCount(0);
  await testInfo.attach("offline-fixture-paused-lookups", {
    body: JSON.stringify({ count: urls.length, urls }), contentType: "application/json"
  });
  expect(urls).toHaveLength(0);
});
