import ar from "../../../_locales/ar/messages.json";
import { expect, expectAttribute, expectCount, expectCSS, expectText, expectVisible, openFixture, test } from "../extension.fixture";
import {
  guide, guideThemes, masthead, nativeLikedVideos, otherSurfaces, setGuideTheme, shortcut, signedInGuide
} from "../../e2e/fixtures/liked-videos";

test("restores a keyboard-accessible Liked videos link below Watch later by default", async ({ addon }) => {
  const page = addon.page;
  await openFixture(page, signedInGuide, "/watch?v=example");
  const link = `#watch-later + ${shortcut}`;
  await expectText(page, link, "Liked videos");
  await expectAttribute(page, link, "href", "/playlist?list=LL");
  await page.focus("#watch-later a");
  await page.keyboard.press("Tab");
  await expectCount(page, `${link}:focus`, 1);
  await page.keyboard.press("Enter");
  await expect.poll(() => page.url()).toBe("https://www.youtube.com/playlist?list=LL");
  await expectAttribute(page, link, "aria-current", "page");
  await page.evaluate(() => {
    history.pushState({}, "", "/");
    document.dispatchEvent(new Event("yt-navigate-finish"));
  });
  await expectCount(page, `${link}[aria-current]`, 0);
  await expectCount(page, shortcut, 1);
});

test("keeps the Liked videos label and thumb readable when the guide changes theme", async ({ addon }) => {
  const page = addon.page;
  await openFixture(page, signedInGuide);
  for (const theme of guideThemes) {
    await page.evaluate(setGuideTheme, theme);
    await expectCSS(page, "#watch-later a", "color", theme.color);
    await expectCSS(page, `${shortcut} span`, "color", theme.color);
    await expectCSS(page, `${shortcut} path`, "stroke", theme.color);
  }
});

test("matches the neighboring guide hover zoom and resets on exit", async ({ addon }) => {
  const { page } = addon;
  await openFixture(page, signedInGuide);
  await expectVisible(page, shortcut);
  await page.hover(shortcut);
  const reduced = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  await expectCSS(page, shortcut, "scale", reduced ? "none" : "1.03");
  await expectCSS(page, `${shortcut} svg`, "scale", reduced ? "none" : "1.06");
  await page.mouse.move(0, 0);
  await expectCSS(page, shortcut, "scale", "none");
  await expectCSS(page, `${shortcut} svg`, "scale", "none");
});

test("defers to native guide links even when collapsed and survives guide replacement", async ({ addon }) => {
  const page = addon.page;
  await openFixture(page, signedInGuide + otherSurfaces);
  await expectCount(page, shortcut, 1);
  await page.$eval("#section-items", (section, markup) => {
    section.insertAdjacentHTML("beforeend", markup);
  }, nativeLikedVideos);
  await expectCount(page, shortcut, 0);
  await expectVisible(page, "#more a", false);
  await page.$eval("#more", (more) => more.removeAttribute("hidden"));
  await expectVisible(page, "#more a");
  await expectText(page, "#more a", "Native likes");
  await expectCount(page, shortcut, 0);
  await page.$eval("#more", (more) => more.remove());
  await expectCount(page, shortcut, 1);
  await page.$eval("ytd-guide-renderer", (old, markup) => {
    old.outerHTML = markup;
  }, guide);
  await expectVisible(page, `#watch-later + ${shortcut}`);
  await expectCount(page, shortcut, 1);
  await expectText(page, "ytd-menu-popup-renderer a", "Saved link");
  await expectAttribute(page, "#mini-entry a", "href", "/playlist?list=WL");
});

test("removes the shortcut on sign-out or an ambiguous or unrelated guide", async ({ addon }) => {
  const page = addon.page;
  await openFixture(page, signedInGuide);
  await expectVisible(page, shortcut);
  await page.evaluate(() => document.getElementById("avatar-btn")!.setAttribute("aria-hidden", "true"));
  await expectCount(page, shortcut, 0);
  await page.evaluate(() => document.getElementById("avatar-btn")!.removeAttribute("aria-hidden"));
  await expectVisible(page, shortcut);
  await page.$eval("ytd-masthead", (header) => header.remove());
  await expectCount(page, shortcut, 0);
  await page.evaluate((markup) => document.body.insertAdjacentHTML("beforeend", markup), masthead);
  await expectVisible(page, shortcut);
  await page.$eval("#watch-later", (entry) => entry.after(entry.cloneNode(true)));
  await expectCount(page, shortcut, 0);
  await page.$eval("#section-items > ytd-guide-entry-renderer:last-child", (entry) => entry.remove());
  await expectVisible(page, shortcut);
  await page.$eval("#history a", (item) => item.setAttribute("href", "https://example.org/feed/history"));
  await expectCount(page, shortcut, 0);
});

test("respects the saved preference, pause and language changes in the open guide", async ({ addon }, testInfo) => {
  const page = addon.page;
  await openFixture(page, signedInGuide);
  await expectVisible(page, shortcut);
  await addon.setStorage({ cfRestoreLikedVideos: false });
  await expectCount(page, shortcut, 0);
  await testInfo.attach("fixture-liked-videos-off", {
    body: Buffer.from(await page.screenshot()), contentType: "image/png"
  });
  await addon.setStorage({ cfRestoreLikedVideos: true });
  await expectVisible(page, shortcut);
  await testInfo.attach("fixture-liked-videos-on", {
    body: Buffer.from(await page.screenshot()), contentType: "image/png"
  });
  await addon.setStorage({ cfLanguage: "ar" });
  await expectText(page, shortcut, ar.contentLikedVideos.message);
  await expectAttribute(page, `${shortcut} span`, "dir", "rtl");
  await addon.setStorage({ cfEnabled: false });
  await expectCount(page, shortcut, 0);
  await addon.setStorage({ cfEnabled: true });
  await expectText(page, shortcut, ar.contentLikedVideos.message);
});
