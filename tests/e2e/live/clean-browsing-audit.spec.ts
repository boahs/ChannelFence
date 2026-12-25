import { expect, test } from "../fixtures/extension.fixture";
import { liveSearchResultSelector } from "../fixtures/live-search-selectors";
import { assertLiveYouTubeAccess } from "../fixtures/live-youtube-access";
import { promoObservations } from "../fixtures/promo-observations";
import { OptionsPage } from "../pages/extension-ui.page";

test.describe.configure({ retries: 0, timeout: 180_000 });

test("clean browsing audit on signed-out YouTube", async ({
  extensionPage: page, extensionContext, extensionId, extensionStorage
}, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  const home = "ytd-browse[page-subtype='home']:not([hidden])";
  const isHome = (url: URL) => url.hostname === "www.youtube.com" && url.pathname === "/";
  const search = "ytd-search:not([hidden])";
  const history = "ytd-browse:not([hidden])";
  const watch = "ytd-watch-flexy:not([hidden])";
  const shorts = ":is(ytd-reel-shelf-renderer, ytd-rich-shelf-renderer[is-shorts], ytd-reel-item-renderer, " +
    "ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2, " +
    ":is(ytd-rich-item-renderer, yt-lockup-view-model, ytd-video-renderer) a[href^='/shorts/'])";
  const options = await extensionContext.newPage();
  await new OptionsPage(options, extensionId).open();
  await expect(options.locator("#version")).toContainText("0.2.16");
  const version = await options.locator("#version").innerText();
  const browser = extensionContext.browser()?.version() || await page.evaluate(() => navigator.userAgent);
  const gaps: string[] = [];
  let step = "home-default";
  const challenge = page.getByText(/unusual traffic|confirm you.re not a bot|before you continue to YouTube/i)
    .filter({ visible: true }).first();

  async function capture(name: string, root: string) {
    const settings = await extensionStorage.get(["cfHideHomeAds", "cfHideHomePromotions", "cfHideHomeShorts"]);
    const sample = await page.evaluate(({ root, shorts }) => {
      const scope = document.querySelector(root);
      const count = (selector: string) => {
        const nodes = [...(scope?.querySelectorAll(selector) || [])];
        const visible = nodes.filter(node => node.checkVisibility({ visibilityProperty: true }) &&
          node.getBoundingClientRect().height > 0);
        return { present: nodes.length, visible: visible.length };
      };
      return {
        route: location.pathname, scrollY, surfaceFound: Boolean(scope),
        videoLinks: count("a[href^='/watch?v=']"),
        controls: count(".cf-block-button"),
        hiddenByBlock: count(".cf-hidden-by-channelfence"),
        recommendations: count("ytd-watch-next-secondary-results-renderer yt-lockup-view-model"),
        shortsMarkers: count(shorts),
        sponsoredSlots: count("ytd-ad-slot-renderer, ytd-promoted-video-renderer, ytd-display-ad-renderer, " +
          "ytd-in-feed-ad-layout-renderer:not(ytd-ad-slot-renderer *)"),
        homePrompts: count("ytd-feed-nudge-renderer"),
        homeInserts: count("ytd-feed-nudge-renderer, ytd-inline-survey-renderer, ytd-statement-banner-renderer, " +
          "ytd-banner-promo-renderer, ytd-chips-shelf-with-video-shelf-renderer, ytd-primetime-promo-renderer, " +
          "mini-game-card-view-model, ytd-mini-game-card-view-model, ytd-brand-video-shelf-renderer, " +
          "ytd-brand-video-singleton-renderer"),
        playerAd: Boolean(scope?.querySelector("#movie_player.ad-showing")),
        playerError: Boolean(scope?.querySelector(".ytp-error")?.checkVisibility()),
        playing: Boolean(scope?.querySelector("#movie_player.playing-mode:not(.ad-showing)"))
      };
    }, { root, shorts });
    const blocked = await challenge.isVisible() || new URL(page.url()).hostname !== "www.youtube.com";
    const evidence = {
      browser, version, commit: process.env.GITHUB_SHA, settings, blocked, ...sample,
      promoCandidates: await page.evaluate(promoObservations),
      adsAndInserts: root === home ? "Home only" : "outside Home cleanup",
      counts: "Rendered DOM, including offscreen items. Zero present means no sample."
    };
    await testInfo.attach(name + ".png", { body: await page.screenshot(), contentType: "image/png" });
    await testInfo.attach(name + ".json", { body: JSON.stringify(evidence, null, 2), contentType: "application/json" });
    assertLiveYouTubeAccess(page.url());
    if (blocked && root !== watch) throw new Error("[YOUTUBE_ACCESS_BLOCKED] " + name);
    if (blocked) {
      gaps.push("YouTube challenged playback on watch");
      expect.soft(blocked, "[YOUTUBE_ACCESS_BLOCKED] " + name).toBe(false);
    }
    expect.soft(sample.surfaceFound, name + " surface missing").toBe(true);
    if (settings.cfHideHomeShorts) expect.soft(sample.shortsMarkers.visible, name + " Shorts").toBe(0);
    if (root === home && settings.cfHideHomeAds) expect.soft(sample.sponsoredSlots.visible, name + " ads").toBe(0);
    if (root === home && settings.cfHideHomePromotions) expect.soft(sample.homeInserts.visible, name + " inserts").toBe(0);
    return sample;
  }

  const results = page.locator(liveSearchResultSelector).filter({ visible: true });
  const homeContent = page.locator(home + " :is(ytd-rich-item-renderer a[href^='/watch'], " +
    "ytd-feed-nudge-renderer, ytd-message-renderer, ytd-background-promo-renderer)").first();
  try {
    await page.bringToFront();
    await page.goto("https://www.youtube.com/", { waitUntil: "domcontentloaded" });
    assertLiveYouTubeAccess(page.url());
    await homeContent.waitFor({ state: "attached" });
    const initial = await capture(step, home);

    step = "home-cleanup";
    await options.bringToFront();
    await options.locator("label:has(#homeAdsToggle)").click();
    await options.locator("label:has(#homePromotionsToggle)").click();
    await page.bringToFront();
    await expect(page.locator("html.cf-hide-home-ads.cf-hide-home-promotions")).toBeAttached();
    const cleaned = await capture(step, home);
    if (initial.videoLinks.visible) expect.soft(cleaned.videoLinks.visible, "ordinary Home links").toBeGreaterThan(0);

    step = "search-before";
    const query = page.locator("input[name='search_query']:visible").first();
    await query.fill("gaming laptop");
    await query.press("Enter");
    await expect(results.first()).toBeVisible({ timeout: 15_000 });
    const before = await capture(step, search);

    step = "search-filtered";
    await options.bringToFront();
    await options.locator("label:has(#shortsToggle)").click();
    await expect.poll(() => extensionStorage.get()).toMatchObject({
      cfHideHomeAds: true, cfHideHomePromotions: true, cfHideHomeShorts: true
    });
    await testInfo.attach("options.png", { body: await options.screenshot(), contentType: "image/png" });
    await page.bringToFront();
    await expect.soft(page.locator(search + " " + shorts + ":visible")).toHaveCount(0);
    await expect(results.first().locator(".cf-block-button").first()).toBeVisible();
    await capture(step, search);
    if (!before.shortsMarkers.visible) gaps.push("No visible Shorts baseline on search");

    step = "organic-watch";
    await results.first().locator("a[href^='/watch?v=']:visible").first().click();
    await expect(page).toHaveURL(/\/watch\?/);
    await expect.soft(page.locator(watch + " #movie_player")).toBeVisible();
    await expect.soft(page.locator(watch + " .cf-channel-header-block").first()).toBeVisible();
    await expect.soft(page.locator(watch + " ytd-watch-next-secondary-results-renderer .cf-block-button")
      .first()).toBeVisible();
    const player = await capture(step, watch);
    if (!player.playing) gaps.push(player.playerAd ? "Pre-roll only" : "Organic playback unconfirmed");

    step = "back-to-search";
    await page.goBack({ waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/results\?/);
    await expect(results.first().locator(".cf-block-button").first()).toBeVisible();
    await capture(step, search);
    const cards = await results.evaluateAll(nodes => nodes.flatMap(node => {
      const identity = node.querySelector(".cf-block-button")?.getAttribute("data-cf-identity");
      const href = node.querySelector("a[href^='/watch?v=']")?.getAttribute("href");
      return identity && href && node.querySelectorAll(".cf-block-button").length === 1 ? [{ identity, href }] : [];
    }));
    const first = cards[0];
    const neighbor = cards.find(card => card.href !== first.href &&
      !card.identity.split("|").some(key => first.identity.split("|").includes(key)));
    if (first && neighbor) {
      const card = (href: string) => results.filter({ has: page.locator(`a[href="${href}"]`) }).first();
      step = "search-blocked";
      await card(first.href).locator(".cf-block-button").click();
      await expect(card(first.href)).toBeHidden();
      await expect(card(neighbor.href)).toBeVisible();
      await expect.poll(() => extensionStorage.get("cfBlockedChannels")).toMatchObject({
        cfBlockedChannels: [{ aliases: expect.arrayContaining(first.identity.split("|")) }]
      });
      await capture(step, search);
      step = "search-undo";
      await page.locator("#cf-toast").getByRole("button", { name: "Undo", exact: true }).click();
      await expect(card(first.href)).toBeVisible();
      await expect(card(neighbor.href)).toBeVisible();
      await expect.poll(() => extensionStorage.get("cfBlockedChannels")).toEqual({ cfBlockedChannels: [] });
      await capture(step, search);
    } else {
      gaps.push("No distinct single-creator pair for block and Undo");
      expect.soft(neighbor, "Block and Undo incomplete").toBeDefined();
    }

    step = "home-after-watch";
    await page.locator("ytd-masthead a[href='/']:visible").first().click();
    await expect(page).toHaveURL(isHome);
    await homeContent.waitFor({ state: "attached" });
    await expect(page.locator("html.cf-hide-home-ads.cf-hide-home-promotions")).toBeAttached();
    const returned = await capture(step, home);
    if (returned.videoLinks.visible) {
      step = "home-scrolled";
      const tiles = page.locator(home + " ytd-rich-item-renderer:visible");
      await tiles.last().scrollIntoViewIfNeeded();
      const scrolled = await capture(step, home);
      if (!scrolled.scrollY) gaps.push("Home did not scroll");
    } else gaps.push("No Home recommendations after watch");

    step = "home-reload";
    await page.reload({ waitUntil: "domcontentloaded" });
    await homeContent.waitFor({ state: "attached" });
    await expect(page.locator("html.cf-hide-home-ads.cf-hide-home-promotions")).toBeAttached();
    const reloaded = await capture(step, home);
    if (!initial.sponsoredSlots.present && !returned.sponsoredSlots.present && !reloaded.sponsoredSlots.present) {
      gaps.push("No sponsored cards in initial, post-watch or reloaded Home");
    }

    step = "history";
    await page.locator("a[href='/feed/history']:visible").first().click();
    await expect(page).toHaveURL(/\/feed\/history/);
    await expect(page.locator(history + " :is(ytd-video-renderer, yt-lockup-view-model, h1, " +
      "ytd-message-renderer, ytd-background-promo-renderer):visible").first()).toBeVisible();
    const past = await capture(step, history);
    if (!past.videoLinks.visible) gaps.push("No History videos served");

    step = "back-from-history";
    await page.goBack({ waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(isHome);
    await homeContent.waitFor({ state: "attached" });
    await expect(page.locator("html.cf-hide-home-ads.cf-hide-home-promotions")).toBeAttached();
    await capture(step, home);
  } catch (error) {
    gaps.push("Incomplete at " + step);
    await testInfo.attach(step + "-incomplete.png", { body: await page.screenshot(), contentType: "image/png" });
    assertLiveYouTubeAccess(page.url());
    if (await challenge.isVisible()) throw new Error("[YOUTUBE_ACCESS_BLOCKED] " + step);
    throw error;
  } finally {
    await testInfo.attach("coverage.json", { body: JSON.stringify({ gaps }), contentType: "application/json" });
    for (const description of gaps) testInfo.annotations.push({ type: "coverage gap", description });
  }
});
