import ar from "../../../_locales/ar/messages.json";
import { expect, test } from "../fixtures/extension.fixture";
import {
  guide, guideThemes, masthead, nativeLikedVideos, otherSurfaces, setGuideTheme, shortcut, signedInGuide
} from "../fixtures/liked-videos";
import { YouTubeSurfacePage } from "../pages/youtube-surface.page";

test("restores a keyboard-accessible Liked videos link below Watch later by default", async ({
  extensionPage: page
}) => {
  await new YouTubeSurfacePage(page).open(signedInGuide, "/watch?v=example");
  const link = page.locator(`#watch-later + ${shortcut}`);
  await expect(link).toHaveAccessibleName("Liked videos");
  await expect(link).toHaveAttribute("href", "/playlist?list=LL");
  await page.locator("#watch-later a").focus();
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("https://www.youtube.com/playlist?list=LL");
  await expect(link).toHaveAttribute("aria-current", "page");
  await page.evaluate(() => {
    history.pushState({}, "", "/");
    document.dispatchEvent(new Event("yt-navigate-finish"));
  });
  await expect(link).not.toHaveAttribute("aria-current", "page");
  await expect(page.locator(shortcut)).toHaveCount(1);
});

test("keeps the Liked videos label and thumb readable when the guide changes theme", async ({
  extensionPage: page
}) => {
  await new YouTubeSurfacePage(page).open(signedInGuide, "/");
  for (const theme of guideThemes) {
    await page.evaluate(setGuideTheme, theme);
    await expect(page.locator("#watch-later a")).toHaveCSS("color", theme.color);
    await expect(page.locator(`${shortcut} span`)).toHaveCSS("color", theme.color);
    await expect(page.locator(`${shortcut} path`)).toHaveCSS("stroke", theme.color);
  }
});

test("matches the neighboring guide hover zoom and resets on exit", async ({ extensionPage: page }) => {
  await new YouTubeSurfacePage(page).open(signedInGuide, "/");
  const link = page.locator(shortcut);
  await link.hover();
  await expect(link).toHaveCSS("scale", "1.03");
  await expect(link.locator("svg")).toHaveCSS("scale", "1.06");
  await page.mouse.move(0, 0);
  await expect(link).toHaveCSS("scale", "none");
  await expect(link.locator("svg")).toHaveCSS("scale", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await link.hover();
  await expect(link).toHaveCSS("scale", "none");
  await expect(link.locator("svg")).toHaveCSS("scale", "none");
});

test("defers to native guide links even when collapsed and survives guide replacement", async ({
  extensionPage: page
}) => {
  await new YouTubeSurfacePage(page).open(signedInGuide + otherSurfaces, "/");
  const link = page.locator(shortcut);
  await expect(link).toHaveCount(1);
  await page.locator("#section-items").evaluate((section, markup) => {
    section.insertAdjacentHTML("beforeend", markup);
  }, nativeLikedVideos);
  await expect(link).toHaveCount(0);
  await expect(page.locator("#more a")).toBeHidden();
  await page.locator("#more").evaluate((more) => more.removeAttribute("hidden"));
  await expect(page.locator("#more a")).toBeVisible();
  await expect(page.locator("#more a")).toHaveText("Native likes");
  await expect(link).toHaveCount(0);
  await page.locator("#more").evaluate((more) => more.remove());
  await expect(link).toHaveCount(1);
  await page.locator("ytd-guide-renderer").evaluate((old, markup) => {
    old.outerHTML = markup;
  }, guide);
  await expect(page.locator(`#watch-later + ${shortcut}`)).toBeVisible();
  await expect(page.locator(shortcut)).toHaveCount(1);
  await expect(page.locator("ytd-menu-popup-renderer a")).toHaveText("Saved link");
  await expect(page.locator("#mini-entry a")).toHaveAttribute("href", "/playlist?list=WL");
});

test("removes the shortcut on sign-out or an ambiguous or unrelated guide", async ({
  extensionPage: page
}) => {
  const youtube = new YouTubeSurfacePage(page);
  await youtube.open(signedInGuide, "/");
  const link = page.locator(shortcut);
  await expect(link).toBeVisible();
  await page.evaluate(() => document.getElementById("avatar-btn")!.setAttribute("aria-hidden", "true"));
  await expect(link).toHaveCount(0);
  await page.evaluate(() => document.getElementById("avatar-btn")!.removeAttribute("aria-hidden"));
  await expect(link).toBeVisible();
  await page.locator("ytd-masthead").evaluate((header) => header.remove());
  await expect(link).toHaveCount(0);
  await youtube.append(masthead);
  await expect(link).toBeVisible();
  await page.locator("#watch-later").evaluate((entry) => entry.after(entry.cloneNode(true)));
  await expect(link).toHaveCount(0);
  await page.locator("#section-items > ytd-guide-entry-renderer").last().evaluate((entry) => entry.remove());
  await expect(link).toBeVisible();
  await page.locator("#history a").evaluate((item) => item.setAttribute("href", "https://example.org/feed/history"));
  await expect(link).toHaveCount(0);
});

test("respects the saved preference, pause and language changes in the open guide", async ({
  extensionPage: page, extensionStorage
}, testInfo) => {
  await new YouTubeSurfacePage(page).open(signedInGuide, "/");
  const link = page.locator(shortcut);
  await expect(link).toBeVisible();
  await extensionStorage.set({ cfRestoreLikedVideos: false });
  await expect(link).toHaveCount(0);
  await testInfo.attach("fixture-liked-videos-off", { body: await page.screenshot(), contentType: "image/png" });
  await extensionStorage.set({ cfRestoreLikedVideos: true });
  await expect(link).toBeVisible();
  await testInfo.attach("fixture-liked-videos-on", { body: await page.screenshot(), contentType: "image/png" });
  await extensionStorage.set({ cfLanguage: "ar" });
  await expect(link).toHaveText(ar.contentLikedVideos.message);
  await expect(link.locator("span")).toHaveAttribute("dir", "rtl");
  await extensionStorage.set({ cfEnabled: false });
  await expect(link).toHaveCount(0);
  await extensionStorage.set({ cfEnabled: true });
  await expect(link).toHaveText(ar.contentLikedVideos.message);
});
