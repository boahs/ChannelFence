import { blockedCreator, expect, test } from "../fixtures/extension.fixture";
import {
  ambiguousKoreanCollaborations, koreanCollaborationFeed, koreanCollaborationLanguages,
  koreanCollaborationLocale, koreanCollaborationNames, replacementKoreanGuest
} from "../fixtures/korean-collaborations";
import { collaborationLayouts, localizedCollaboration } from "../fixtures/localized-collaboration";
import { rightRailLockup } from "../fixtures/youtube-fixtures";
import { YouTubeSurfacePage } from "../pages/youtube-surface.page";

for (const scenario of koreanCollaborationLanguages) {
  test(`preserves Korean collaborator names on ${scenario.pageLanguage} YouTube with ${scenario.uiLanguage} controls`, async ({
    extensionPage, extensionStorage
  }, testInfo) => {
    await extensionStorage.set({ cfLanguage: scenario.uiLanguage });
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(koreanCollaborationFeed(scenario.locale), "/results?search_query=collaboration", scenario.pageLanguage);
    for (const layout of collaborationLayouts) {
      await expect(youtube.blockButton(layout)).toHaveCount(2);
      for (const name of koreanCollaborationNames) {
        const label = scenario.uiLanguage === "ko" ? `${name} 차단` : `Block ${name}`;
        await expect(youtube.card(layout).getByRole("button", { name: label, exact: true })).toBeVisible();
      }
    }
    await testInfo.attach("korean-collaboration-controls", { body: await extensionPage.screenshot(), contentType: "image/png" });
    await expect(await youtube.openCreatorMenuItems("legacy-search-menu")).toHaveCount(2);
    const guest = koreanCollaborationNames[1];
    const menuLabel = scenario.uiLanguage === "ko" ? `ChannelFence로 ${guest} 차단` : `Block ${guest} with ChannelFence`;
    await extensionPage.getByRole("menuitem", { name: menuLabel, exact: true }).click();
    for (const layout of collaborationLayouts) await expect(youtube.card(layout)).toBeHidden();
    await expect(youtube.card("solo-guest")).toBeHidden();
    await expect(youtube.card("solo-lead")).toBeVisible();
    await expect(youtube.card("partial-name")).toBeVisible();
    expect((await extensionStorage.get<{ cfBlockedChannels: unknown[] }>("cfBlockedChannels")).cfBlockedChannels)
      .toEqual([expect.objectContaining({ key: `name:${guest}`, aliases: [`name:${guest}`], displayName: guest })]);
    await extensionPage.reload({ waitUntil: "domcontentloaded" });
    for (const layout of collaborationLayouts) await expect(youtube.card(layout)).toBeHidden();
    await expect(youtube.card("partial-name")).toBeVisible();
  });
}

test("does not invent Korean collaborators without reliable creator boundaries", async ({ extensionPage, extensionStorage }) => {
  await extensionStorage.set({ cfBlockedChannels: [blockedCreator("@guest", koreanCollaborationNames[1])] });
  const youtube = new YouTubeSurfacePage(extensionPage);
  await youtube.open(ambiguousKoreanCollaborations(), "/results?search_query=collaboration", "ko-KR");
  // Wait for the scan to reach the known owner before checking absent controls.
  await expect(youtube.card("legacy-search").locator('[data-cf-identity="handle:@hmtvmusic"]')).toBeVisible();
  for (let index = 0; index < 4; index++) {
    await expect(youtube.card(`ambiguous-${index}`)).toBeVisible();
    await expect(youtube.blockButton(`ambiguous-${index}`)).toHaveCount(0);
  }
  // A badge after the entire byline does not establish the guest's boundary.
  // The hidden avatar URL still identifies the lead and remains blockable.
  await expect(youtube.card("legacy-search")).toBeVisible();
  await expect(youtube.blockButton("legacy-search")).toHaveCount(1);
  await youtube.card("legacy-search").locator('[data-cf-identity="handle:@hmtvmusic"]').click();
  await expect(youtube.card("legacy-search")).toBeHidden();
  const stored = await extensionStorage.get<{ cfBlockedChannels: Array<{ aliases: string[] }> }>("cfBlockedChannels");
  expect(stored.cfBlockedChannels.map((entry) => entry.aliases))
    .toEqual([["handle:@hmtvmusic"], ["handle:@guest"]]);
});

test("updates Korean collaboration controls after native creator and statistics changes", async ({ extensionPage, extensionStorage }) => {
  const youtube = new YouTubeSurfacePage(extensionPage);
  await youtube.open(localizedCollaboration("modern-search", koreanCollaborationLocale, koreanCollaborationNames) +
    rightRailLockup({ id: "old-guest", displayName: koreanCollaborationNames[1] }) +
    rightRailLockup({ id: "new-guest", displayName: replacementKoreanGuest }), "/results?search_query=collaboration", "ko-KR");
  await expect(youtube.blockButton("modern-search")).toHaveCount(2);
  await youtube.card("modern-search").evaluate((card, guest) => {
    const fields = card.querySelectorAll('.ytContentMetadataViewModelMetadataText[role="text"]');
    fields[1].textContent = `및 ${guest}`;
    fields[2].textContent = "조회수 3.4만회";
    fields[3].textContent = "2일 전";
  }, replacementKoreanGuest);
  const controls = youtube.blockButton("modern-search");
  await expect(controls).toHaveCount(2);
  await expect(youtube.card("modern-search").getByRole("button", { name: `Block ${replacementKoreanGuest}`, exact: true })).toBeVisible();
  expect(await controls.evaluateAll((buttons) => buttons.map((button) => button.getAttribute("data-cf-identity"))))
    .toEqual([`name:${koreanCollaborationNames[0]}`, `name:${replacementKoreanGuest}`]);
  await youtube.card("modern-search").getByRole("button", { name: `Block ${replacementKoreanGuest}`, exact: true }).click();
  await expect(youtube.card("modern-search")).toBeHidden();
  await expect(youtube.card("new-guest")).toBeHidden();
  await expect(youtube.card("old-guest")).toBeVisible();
  expect((await extensionStorage.get<{ cfBlockedChannels: Array<{ key: string }> }>("cfBlockedChannels"))
    .cfBlockedChannels.map((entry) => entry.key)).toEqual([`name:${replacementKoreanGuest}`]);
});
