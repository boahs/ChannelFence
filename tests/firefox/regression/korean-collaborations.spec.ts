import {
  blockedCreator, expect, expectCount, expectVisible, openCreatorMenu, openFixture, test
} from "../extension.fixture";
import {
  ambiguousKoreanCollaborations, koreanCollaborationFeed, koreanCollaborationLanguages,
  koreanCollaborationLocale, koreanCollaborationNames, replacementKoreanGuest
} from "../../e2e/fixtures/korean-collaborations";
import { collaborationLayouts, localizedCollaboration } from "../../e2e/fixtures/localized-collaboration";
import { rightRailLockup } from "../../e2e/fixtures/youtube-fixtures";

for (const scenario of koreanCollaborationLanguages) {
  test(`preserves Korean collaborator names on ${scenario.pageLanguage} YouTube with ${scenario.uiLanguage} controls`, async ({ addon }, testInfo) => {
    const page = addon.page;
    await addon.setStorage({ cfLanguage: scenario.uiLanguage });
    await openFixture(page, koreanCollaborationFeed(scenario.locale), "/results?search_query=collaboration", scenario.pageLanguage);
    for (const layout of collaborationLayouts) {
      await expectCount(page, `[data-testid="${layout}"] .cf-block-button`, 2);
      for (const name of koreanCollaborationNames) {
        const label = scenario.uiLanguage === "ko" ? `${name} 차단` : `Block ${name}`;
        await expectVisible(page, `[data-testid="${layout}"] button[aria-label="${label}"]`);
      }
    }
    await testInfo.attach("korean-collaboration-controls", { body: Buffer.from(await page.screenshot()), contentType: "image/png" });
    await openCreatorMenu(page, '[data-testid="legacy-search-menu"]');
    await expectCount(page, ".cf-menu-item", 2);
    const guest = koreanCollaborationNames[1];
    const menuLabel = scenario.uiLanguage === "ko" ? `ChannelFence로 ${guest} 차단` : `Block ${guest} with ChannelFence`;
    await page.locator(`[role="menuitem"][aria-label="${menuLabel}"]`).click();
    for (const layout of collaborationLayouts) await expectVisible(page, `[data-testid="${layout}"]`, false);
    await expectVisible(page, '[data-testid="solo-guest"]', false);
    await expectVisible(page, '[data-testid="solo-lead"]');
    await expectVisible(page, '[data-testid="partial-name"]');
    expect((await addon.getStorage<{ cfBlockedChannels: unknown[] }>("cfBlockedChannels")).cfBlockedChannels)
      .toEqual([expect.objectContaining({ key: `name:${guest}`, aliases: [`name:${guest}`], displayName: guest })]);
    await page.reload({ waitUntil: "domcontentloaded" });
    for (const layout of collaborationLayouts) await expectVisible(page, `[data-testid="${layout}"]`, false);
    await expectVisible(page, '[data-testid="partial-name"]');
  });
}

test("does not invent Korean collaborators without reliable creator boundaries", async ({ addon }) => {
  const page = addon.page;
  await addon.setStorage({ cfBlockedChannels: [blockedCreator("@guest", koreanCollaborationNames[1])] });
  await openFixture(page, ambiguousKoreanCollaborations(), "/results?search_query=collaboration", "ko-KR");
  // Wait for the scan to reach the known owner before checking absent controls.
  await expectVisible(page, '[data-testid="legacy-search"] [data-cf-identity="handle:@hmtvmusic"]');
  for (let index = 0; index < 4; index++) {
    await expectVisible(page, `[data-testid="ambiguous-${index}"]`);
    await expectCount(page, `[data-testid="ambiguous-${index}"] .cf-block-button`, 0);
  }
  // A badge after the entire byline does not establish the guest's boundary.
  // The hidden avatar URL still identifies the lead and remains blockable.
  await expectVisible(page, '[data-testid="legacy-search"]');
  await expectCount(page, '[data-testid="legacy-search"] .cf-block-button', 1);
  await page.locator('[data-testid="legacy-search"] [data-cf-identity="handle:@hmtvmusic"]').click();
  await expectVisible(page, '[data-testid="legacy-search"]', false);
  const stored = await addon.getStorage<{ cfBlockedChannels: Array<{ aliases: string[] }> }>("cfBlockedChannels");
  expect(stored.cfBlockedChannels.map((entry) => entry.aliases))
    .toEqual([["handle:@hmtvmusic"], ["handle:@guest"]]);
});

test("updates Korean collaboration controls after native creator and statistics changes", async ({ addon }) => {
  const page = addon.page;
  await openFixture(page, localizedCollaboration("modern-search", koreanCollaborationLocale, koreanCollaborationNames) +
    rightRailLockup({ id: "old-guest", displayName: koreanCollaborationNames[1] }) +
    rightRailLockup({ id: "new-guest", displayName: replacementKoreanGuest }), "/results?search_query=collaboration", "ko-KR");
  const card = '[data-testid="modern-search"]';
  await expectCount(page, card + " .cf-block-button", 2);
  await page.$eval(card, (element, guest) => {
    const fields = element.querySelectorAll('.ytContentMetadataViewModelMetadataText[role="text"]');
    fields[1].textContent = `및 ${guest}`;
    fields[2].textContent = "조회수 3.4만회";
    fields[3].textContent = "2일 전";
  }, replacementKoreanGuest);
  await expectCount(page, card + " .cf-block-button", 2);
  await expectVisible(page, `${card} button[aria-label="Block ${replacementKoreanGuest}"]`);
  expect(await page.$$eval(card + " .cf-block-button", (buttons) => buttons.map((button) => button.getAttribute("data-cf-identity"))))
    .toEqual([`name:${koreanCollaborationNames[0]}`, `name:${replacementKoreanGuest}`]);
  await page.locator(`${card} button[aria-label="Block ${replacementKoreanGuest}"]`).click();
  await expectVisible(page, card, false);
  await expectVisible(page, '[data-testid="new-guest"]', false);
  await expectVisible(page, '[data-testid="old-guest"]');
  expect((await addon.getStorage<{ cfBlockedChannels: Array<{ key: string }> }>("cfBlockedChannels"))
    .cfBlockedChannels.map((entry) => entry.key)).toEqual([`name:${replacementKoreanGuest}`]);
});
