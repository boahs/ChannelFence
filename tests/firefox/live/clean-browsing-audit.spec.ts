import { TimeoutError } from "puppeteer-core";
import { liveSearchResultSelector } from "../../e2e/fixtures/live-search-selectors";
import { assertLiveYouTubeAccess } from "../../e2e/fixtures/live-youtube-access";
import { promoObservations } from "../../e2e/fixtures/promo-observations";
import { activateExtensionPage, expect, openOptions, test } from "../extension.fixture";

test.describe.configure({ retries: 0 });

test("clean browsing audit on signed-out YouTube", async ({ addon }, info) => {
  test.setTimeout(150_000);
  const { browser, page, ui } = addon;
  const firefox = await browser.version();
  const minecraft = 'ytd-search :is(ytd-video-renderer,ytd-grid-video-renderer,ytd-channel-renderer,yt-lockup-view-model)' +
    ':has(a[href="/@minecraft" i]):not(ytd-watch-card-hero-video-renderer *,ytd-watch-card-compact-video-renderer *)';
  await page.setViewport({ width: 1440, height: 1000 });

  async function capture(name: string, status: string) {
    const metrics = await page.evaluate((minecraft) => {
      const all = (selector: string) => Array.from(document.querySelectorAll(selector));
      const visible = (el: Element) => el.checkVisibility({ checkVisibilityCSS: true }) && el.getClientRects().length > 0;
      const count = (selector: string) => all(selector).filter(visible).length;
      const hiddenShorts = new Set(all('.cf-hidden-shorts-by-channelfence a[href^="/shorts/"]').map(a => (a as HTMLAnchorElement).pathname));
      const panel = all("ytd-watch-card-hero-video-renderer, ytd-watch-card-compact-video-renderer");
      return {
        homeVideos: count('ytd-rich-item-renderer:has(a[href^="/watch"])'),
        homePrompt: count("ytd-feed-nudge-renderer"), ads: count("ytd-ad-slot-renderer"),
        searchVideos: count("ytd-video-renderer"), channels: count("ytd-channel-renderer"),
        shorts: count('ytm-shorts-lockup-view-model-v2, ytd-reel-item-renderer'),
        shortLinks: count('ytd-rich-item-renderer a[href^="/shorts/"]'),
        hiddenShorts: hiddenShorts.size, controls: count(".cf-block-button"),
        recommendations: count("ytd-watch-next-secondary-results-renderer yt-lockup-view-model"),
        comments: count("ytd-comment-thread-renderer"),
        minecraftResults: count(minecraft),
        blockedCards: all(".cf-hidden-by-channelfence").length,
        panel: panel.length ? panel.map(card => {
          const id = new URLSearchParams(card.querySelector<HTMLAnchorElement>('a[href^="/watch"]')?.search).get("v");
          return { id, visible: visible(card), minecraft: !!card.querySelector('a[href="/@minecraft" i]'),
            controls: card.querySelectorAll(".cf-block-button").length,
            hiddenShortCopy: hiddenShorts.has("/shorts/" + id) };
        }) : "not served"
      };
    }, minecraft);
    const promoCandidates = await page.evaluate(promoObservations);
    const evidence = { firefox, commit: process.env.GITHUB_SHA, status, ...metrics, promoCandidates };
    await info.attach(name + ".json", { body: JSON.stringify(evidence, null, 2), contentType: "application/json" });
    await info.attach(name + ".png", { body: Buffer.from(await page.screenshot()), contentType: "image/png" });
    return metrics;
  }

  async function visit(name: string, path: string, ready: string) {
    const response = path ? await page.goto("https://www.youtube.com" + path, { waitUntil: "domcontentloaded" })
      : await page.reload({ waitUntil: "domcontentloaded" });
    const url = new URL(page.url());
    if (url.hostname !== "www.youtube.com" || (response && response.status() >= 400)) {
      await info.attach(name + "-gate", { body: `Access gate or HTTP error: ${url.hostname} ${response?.status()}`, contentType: "text/plain" });
      assertLiveYouTubeAccess(page.url());
      throw new Error("Live access unavailable. Remaining visits are inconclusive.");
    }
    let status = "rendered";
    try {
      await page.waitForSelector(ready + ", ytd-feed-nudge-renderer, ytd-message-renderer, ytd-enforcement-message-view-model", { timeout: 12_000 });
    } catch (error) {
      if (!(error instanceof TimeoutError)) throw error;
      status = "inconclusive: expected content not served";
    }
    if (await page.$("ytd-feed-nudge-renderer, ytd-message-renderer")) status = "empty or message shown";
    const gate = await page.evaluate(() => /unusual traffic|before you continue to YouTube|sign in to confirm you.re not a bot/i.test(document.body.innerText));
    if (!path && !gate) await page.waitForSelector("html.cf-hide-home-promotions.cf-hide-home-ads");
    const metrics = await capture(name, gate ? "access gate" : status);
    if (gate) throw new Error("YouTube access gate. Remaining visits are inconclusive.");
    if (status !== "rendered") info.annotations.push({ type: "coverage gap", description: name + " " + status });
    return metrics;
  }

  await visit("01-home", "/", "ytd-rich-item-renderer");
  await openOptions(addon);
  for (const id of ["shortsToggle", "homeAdsToggle", "homePromotionsToggle"]) {
    await ui.locator(`label:has(#${id})`).click();
  }
  await expect.poll(() => addon.getStorage()).toMatchObject({ cfHideHomeShorts: true, cfHideHomeAds: true, cfHideHomePromotions: true });
  await page.bringToFront();
  await page.waitForSelector("html.cf-hide-home-promotions.cf-hide-home-ads");
  const cleaned = await capture("02-clean-home", "cleanup enabled");
  const reloaded = await visit("03-reload", "", "ytd-rich-item-renderer");
  for (const home of [cleaned, reloaded]) {
    expect.soft(home.ads, "Home ads after cleanup").toBe(0);
    expect.soft(home.shorts, "Home Shorts after cleanup").toBe(0);
  }
  await visit("04-history", "/feed/history", "ytd-video-renderer, ytd-background-promo-renderer, ytd-browse h1");
  await page.goBack({ waitUntil: "domcontentloaded" });
  assertLiveYouTubeAccess(page.url());
  await page.waitForSelector("html.cf-hide-home-promotions.cf-hide-home-ads ytd-browse[page-subtype='home']");
  const back = await capture("04-back-home", "Back from History");
  expect.soft(back.ads, "Home ads after returning from History").toBe(0);
  expect.soft(back.shorts, "Home Shorts after returning from History").toBe(0);
  await visit("05-channel", "/@minecraft", ".cf-channel-header-block");
  const dedicated = await visit("06-channel-shorts", "/@minecraft/shorts", 'ytd-rich-item-renderer a[href^="/shorts/"]');
  if (dedicated.hiddenShorts) expect.soft(dedicated.shortLinks, "Channel Shorts tab").toBeGreaterThan(0);
  const before = await visit("07-search", "/results?search_query=minecraft", liveSearchResultSelector + " .cf-block-button");

  const watch = await page.evaluate(selector => [...document.querySelectorAll(selector)].find(card =>
    card.checkVisibility() && card.querySelector(".cf-block-button") && !card.querySelector('a[href="/@minecraft" i]') &&
    !card.closest("ytd-ad-slot-renderer"))?.querySelector('a[href^="/watch?v="]')?.getAttribute("href"), liveSearchResultSelector);
  await activateExtensionPage(ui);
  await ui.locator("#manualBlockInput").fill("@minecraft");
  await ui.locator("#manualBlockButton").click();
  await expect.poll(() => addon.getStorage("cfBlockedChannels")).toMatchObject({ cfBlockedChannels: [{ key: "handle:@minecraft" }] });
  await page.bringToFront();
  let outcome = "saved @minecraft, no ordinary match to verify filtering";
  if (before.minecraftResults) {
    await expect.soft.poll(() => page.$$eval(minecraft, cards =>
      cards.filter(card => card.checkVisibility({ checkVisibilityCSS: true })).length
    ), { message: "All ordinary Minecraft matches should disappear" }).toBe(0);
    outcome = "saved @minecraft, compare visible ordinary matches and panel against 07-search";
  }
  await capture("08-saved-block", outcome);
  if (!watch) {
    await info.attach("09-watch", { body: "Inconclusive: no ordinary video served", contentType: "text/plain" });
    return;
  }
  await visit("09-watch", watch, "ytd-watch-next-secondary-results-renderer .cf-block-button");
  await page.evaluate(() => window.scrollBy(0, innerHeight));
  let comments = "comments loaded";
  try {
    await page.waitForSelector("ytd-comment-thread-renderer", { visible: true, timeout: 5_000 });
  } catch (error) {
    if (!(error instanceof TimeoutError)) throw error;
    comments = "comments not served or still loading";
  }
  await capture("10-watch-next", comments);
});
