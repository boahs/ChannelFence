import { commentLayoutFixture } from "../../e2e/fixtures/comment-layout";
import { shortsShelf } from "../../e2e/fixtures/youtube-fixtures";
import { blockedCreator, expect, expectCount, expectVisible, openFixture, test, type MetadataRequest } from "../extension.fixture";

test.describe.configure({ retries: 0 });

test("clean browsing audit - offline fixture - blocking a reply preserves its parent and sibling", async ({
  addon
}, testInfo) => {
  const { page } = addon;
  await openFixture(page, commentLayoutFixture("ltr"), "/watch?v=fixture-video");
  const visibility = () => page.evaluate(() => Object.fromEntries(
    ["parent", "reply", "ownerreply", "regular"].map(id =>
      [id, document.querySelector(`[data-testid="${id}"]`)?.checkVisibility({ checkVisibilityCSS: true })])
  ));
  await expectVisible(page, '[data-testid="ownerreply"] .cf-block-button');
  const before = await visibility();
  expect(before).toEqual({ parent: true, reply: true, ownerreply: true, regular: true });
  await testInfo.attach("offline-fixture-before-block", { body: Buffer.from(await page.screenshot()), contentType: "image/png" });
  await page.locator('[data-testid="ownerreply"] .cf-block-button').click();
  await expectVisible(page, '[data-testid="ownerreply"]', false);
  await testInfo.attach("offline-fixture-after-block", { body: Buffer.from(await page.screenshot()), contentType: "image/png" });
  const after = await visibility();
  const { cfBlockedChannels } = await addon.getStorage<{ cfBlockedChannels: { key: string }[] }>("cfBlockedChannels");
  const keys = cfBlockedChannels.map(entry => entry.key);
  await testInfo.attach("offline-fixture-comments", {
    body: JSON.stringify({ before, after, keys }), contentType: "application/json"
  });
  expect(keys).toEqual(["handle:@ownerreply"]);
  expect(after).toEqual({ ...before, ownerreply: false });
});

test("clean browsing audit - offline fixture - paused filtering skips new Shorts metadata", async ({
  addon
}, testInfo) => {
  const { page } = addon;
  await addon.setStorage({ cfBlockedChannels: [blockedCreator("@unrelated", "Unrelated")] });
  const requests: MetadataRequest[] = [];
  await openFixture(page, commentLayoutFixture("ltr"), "/", "en", { requests, creator: "compactshortscreator" });
  await expectVisible(page, '[data-testid="regular"] .cf-block-button');
  await addon.setStorage({ cfEnabled: false });
  await expectCount(page, ".cf-block-button", 0);
  expect(requests).toHaveLength(0);

  // A stale hidden class on the last card must be cleared by the paused mutation scan.
  await page.evaluate(html => {
    document.body.insertAdjacentHTML("beforeend", html);
    document.querySelector('[data-testid="regular-video"]')!.classList.add("cf-hidden-by-channelfence");
  }, shortsShelf());
  await expectVisible(page, '[data-testid="regular-video"]');
  await expectCount(page, ".cf-compact-short-pending", 0);
  const urls = requests.map(request => request.url);
  await testInfo.attach("offline-fixture-paused-lookups", {
    body: JSON.stringify({ count: urls.length, urls }), contentType: "application/json"
  });
  expect(urls).toHaveLength(0);
});
