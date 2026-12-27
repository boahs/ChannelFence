import { blockedCreator, expect, test } from "../fixtures/extension.fixture";
import { buttonAppearance } from "../fixtures/button-appearance";
import { OptionsPage, PopupPage } from "../pages/extension-ui.page";

test.describe("extension UI", () => {
  for (const colorScheme of ["light", "dark"] as const) {
    test.describe(`${colorScheme} mode`, () => {
      test("options action buttons remain readable when hovered and keyboard focused", async ({
        extensionId, extensionPage
      }, testInfo) => {
        await extensionPage.emulateMedia({ colorScheme });
        await new OptionsPage(extensionPage, extensionId).open();
        const tabStops = [
          ["#manualBlockInput", "#manualBlockButton"],
          ["#searchInput", "#exportButton"],
          ["#exportButton", "#importButton"],
          ["#importButton", "#clearButton"]
        ];
        for (const [previous, selector] of tabStops) {
          const button = extensionPage.locator(selector);
          await extensionPage.mouse.move(0, 0);
          const normal = await button.evaluate(buttonAppearance);
          expect(normal.contrast, `${selector} normal contrast`).toBeGreaterThanOrEqual(4.5);

          await button.hover();
          const hovered = await button.evaluate(buttonAppearance);
          expect(hovered.contrast, `${selector} hover contrast`).toBeGreaterThanOrEqual(4.5);
          expect(hovered.background).not.toBe(normal.background);
          expect(hovered.color).toBe(normal.color);
          await testInfo.attach(`${colorScheme}-${selector.slice(1)}-hover`, {
            body: await extensionPage.locator(selector === "#manualBlockButton" ? "#manualBlockForm" : ".list-toolbar").screenshot(),
            contentType: "image/png"
          });

          await extensionPage.mouse.move(0, 0);
          await extensionPage.locator(previous).focus();
          await extensionPage.keyboard.press("Tab");
          await expect(button).toBeFocused();
          const focused = await button.evaluate(buttonAppearance);
          expect(focused.contrast, `${selector} keyboard contrast`).toBeGreaterThanOrEqual(4.5);
          expect(focused.focusVisible).toBe(true);
          expect(focused.outlineStyle).toBe("solid");
          expect(focused.outlineWidth).toBeGreaterThanOrEqual(2);

          await button.evaluate((element: HTMLButtonElement) => { element.disabled = true; });
          await button.hover();
          const disabled = await button.evaluate(buttonAppearance);
          expect(disabled.background).toBe(normal.background);
          expect(disabled.color).toBe(normal.color);
          expect(disabled.opacity).toBeLessThan(1);
          expect(disabled.cursor).toBe("not-allowed");
          await button.evaluate((element: HTMLButtonElement) => { element.disabled = false; });
        }
        expect((await extensionPage.locator("#clearButton").evaluate(buttonAppearance)).color)
          .not.toBe((await extensionPage.locator("#importButton").evaluate(buttonAppearance)).color);
      });
    });
  }

  test("popup shows the block list and unblocks a creator", async ({
    extensionId,
    extensionPage,
    extensionStorage
  }) => {
    await extensionStorage.set({
      cfBlockedChannels: [blockedCreator("@alpha", "Alpha Creator")]
    });
    const popup = new PopupPage(extensionPage, extensionId);
    await popup.open();

    await expect(extensionPage.locator("#blockedCount")).toHaveText("1");
    await expect(extensionPage.locator("#recentList")).toContainText("alpha");
    await expect(extensionPage.getByRole("link", { name: "Report a bug" })).toHaveAttribute(
      "href",
      "https://github.com/boahs/ChannelFence/issues/new?template=bug_report.yml"
    );
    await extensionPage.getByRole("button", { name: "Unblock alpha" }).click();
    await expect(extensionPage.locator("#blockedCount")).toHaveText("0");
    expect((await extensionStorage.get<{ cfBlockedChannels: unknown[] }>("cfBlockedChannels"))
      .cfBlockedChannels).toEqual([]);
  });

  test("options searches and updates the local block list", async ({
    extensionId,
    extensionPage,
    extensionStorage
  }) => {
    await extensionStorage.set({
      cfBlockedChannels: [
        blockedCreator("@alpha", "Alpha Creator"),
        blockedCreator("@beta", "Beta Creator")
      ]
    });
    const options = new OptionsPage(extensionPage, extensionId);
    await options.open();

    await expect(extensionPage.locator("#blockedCount")).toHaveText("2");
    await expect(extensionPage.getByRole("link", { name: "Leave a review" })).toHaveAttribute(
      "href",
      "https://chromewebstore.google.com/detail/channelfence-%E2%80%93-youtube-ch/koeingndpmmgabfoihkcoikiopgkjenm/reviews"
    );
    await extensionPage.getByRole("searchbox", { name: "Search blocked creators" }).fill("beta");
    await expect(extensionPage.locator("#blockList")).toContainText("beta");
    await expect(extensionPage.locator("#blockList")).not.toContainText("alpha");

    await extensionPage.locator("#blockList").getByRole("button", { name: "Unblock" }).click();
    await expect(extensionPage.locator("#blockedCount")).toHaveText("1");
    const stored = await extensionStorage.get<{ cfBlockedChannels: Array<{ displayName: string }> }>(
      "cfBlockedChannels"
    );
    expect(stored.cfBlockedChannels.map((entry) => entry.displayName)).toEqual(["alpha"]);
  });

  test("options pages a 500-creator list while keeping every entry searchable", async ({
    extensionId,
    extensionPage,
    extensionStorage
  }) => {
    await extensionStorage.set({
      cfBlockedChannels: Array.from({ length: 500 }, (_, index) =>
        blockedCreator(`@creator-${index}`, `Creator ${index}`))
    });
    const options = new OptionsPage(extensionPage, extensionId);
    await options.open();

    await expect(extensionPage.locator("#blockedCount")).toHaveText("500");
    await expect(extensionPage.locator("#blockList > li")).toHaveCount(200);
    await expect(extensionPage.locator("#listStatus"))
      .toHaveText("Showing 200 of 500 matching creators.");

    await extensionPage.getByRole("button", { name: "Show 200 more" }).click();
    await expect(extensionPage.locator("#blockList > li")).toHaveCount(400);

    await extensionPage.getByRole("searchbox", { name: "Search blocked creators" })
      .fill("Creator 499");
    await expect(extensionPage.locator("#blockList > li")).toHaveCount(1);
    await expect(extensionPage.locator("#blockList")).toContainText("creator-499");
    await expect(extensionPage.locator("#listPagination")).toBeHidden();
  });

  test("options toggles settings and imports a ChannelFence backup", async ({
    extensionId,
    extensionPage,
    extensionStorage
  }) => {
    const options = new OptionsPage(extensionPage, extensionId);
    await options.open();

    await extensionPage.getByRole("checkbox", { name: "Enable ChannelFence" }).locator("..").click();
    await extensionPage.getByRole("checkbox", { name: "Hide comments from blocked creators" })
      .locator("..")
      .click();
    await extensionPage.getByRole("checkbox", { name: "Hide Shorts in YouTube feeds" })
      .locator("..")
      .click();
    await extensionPage.locator("#importFile").setInputFiles({
      name: "channelfence-backup.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({
        product: "ChannelFence",
        formatVersion: 1,
        blockedChannels: [blockedCreator("@imported", "Imported Creator")]
      }))
    });

    await expect(extensionPage.locator("#toast")).toContainText("Imported 1 creator");
    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{ displayName: string }>;
      cfEnabled: boolean;
      cfHideComments: boolean;
      cfHideHomeShorts: boolean;
    }>(["cfBlockedChannels", "cfEnabled", "cfHideComments", "cfHideHomeShorts"]);
    expect(stored).toMatchObject({
      cfEnabled: false,
      cfHideComments: false,
      cfHideHomeShorts: true
    });
    expect(stored.cfBlockedChannels[0].displayName).toBe("imported");
  });

  test("restoring Liked videos defaults on and respects a saved opt-out", async ({
    extensionId, extensionPage, extensionStorage
  }) => {
    await new OptionsPage(extensionPage, extensionId).open();
    const toggle = extensionPage.getByRole("checkbox", { name: "Restore Liked videos" });
    await expect(toggle).toBeEnabled();
    await expect(toggle).toBeChecked();
    await toggle.locator("..").click();
    await expect.poll(() => extensionStorage.get("cfRestoreLikedVideos")).toEqual({ cfRestoreLikedVideos: false });

    await extensionPage.reload();
    await expect(toggle).toBeEnabled();
    await expect(toggle).not.toBeChecked();
    await extensionStorage.set({ cfRestoreLikedVideos: true });
    await expect(toggle).toBeChecked();
  });

  test("popup toggles the Hide Shorts in feeds preference", async ({
    extensionId,
    extensionPage,
    extensionStorage
  }) => {
    const popup = new PopupPage(extensionPage, extensionId);
    await popup.open();

    const toggle = extensionPage.getByRole("checkbox", { name: "Hide Shorts in YouTube feeds" });
    await expect(toggle).not.toBeChecked();
    await toggle.locator("..").click();
    await expect(toggle).toBeChecked();

    const stored = await extensionStorage.get<{ cfHideHomeShorts: boolean }>("cfHideHomeShorts");
    expect(stored.cfHideHomeShorts).toBe(true);
  });

  test("keeps an open options tab and popup synchronized", async ({
    extensionContext,
    extensionId,
    extensionPage
  }) => {
    const options = new OptionsPage(extensionPage, extensionId);
    await options.open();
    const optionsToggle = extensionPage.getByRole("checkbox", {
      name: "Hide Shorts in YouTube feeds"
    });
    await expect(optionsToggle).not.toBeChecked();

    const popupPage = await extensionContext.newPage();
    const popup = new PopupPage(popupPage, extensionId);
    await popup.open();
    const popupToggle = popupPage.getByRole("checkbox", {
      name: "Hide Shorts in YouTube feeds"
    });
    await popupToggle.locator("..").click();

    await expect(popupToggle).toBeChecked();
    await expect(optionsToggle).toBeChecked();

    await optionsToggle.locator("..").click();
    await expect(optionsToggle).not.toBeChecked();
    await expect(popupToggle).not.toBeChecked();
    await popupPage.close();
  });

  test("Home cleanup is opt-in and synchronizes without changing existing preferences", async ({
    extensionContext, extensionId, extensionPage, extensionStorage
  }) => {
    const existingPreferences = {
      cfEnabled: false,
      cfHideComments: false,
      cfHideHomeShorts: true,
      cfBlockedChannels: [blockedCreator("@kept", "Kept Creator")]
    };
    await extensionStorage.set(existingPreferences);
    const options = new OptionsPage(extensionPage, extensionId);
    await options.open();
    await expect(extensionPage.getByRole("checkbox", { name: "Hide Shorts in YouTube feeds" }))
      .toBeChecked();

    const popupPage = await extensionContext.newPage();
    const popup = new PopupPage(popupPage, extensionId);
    await popup.open();
    const optionsSize = extensionPage.getByRole("combobox", { name: "Thumbnail size" });
    const popupSize = popupPage.locator("#compactHomeSizeSelect");
    await expect(popupPage.getByRole("checkbox", { name: "Hide Shorts in YouTube feeds" }))
      .toBeChecked();
    await expect(optionsSize).toBeDisabled();
    await expect(popupSize).toBeHidden();
    await expect(popupSize).toBeDisabled();
    await expect(optionsSize).toHaveValue("medium");
    await expect(popupSize).toHaveValue("medium");

    const labels = [
      "Hide sponsored cards on Home", "Hide annoying YouTube features", "Compact Home grid"
    ];
    for (const name of labels) {
      const optionsToggle = extensionPage.getByRole("checkbox", { name, exact: true });
      const popupToggle = popupPage.getByRole("checkbox", { name, exact: true });
      await expect(optionsToggle).not.toBeChecked();
      await expect(popupToggle).not.toBeChecked();
      await popupToggle.locator("..").click();
      await expect(optionsToggle).toBeChecked();
      await expect(popupToggle).toBeChecked();
    }
    await expect(optionsSize).toBeEnabled();
    await expect(popupSize).toBeVisible();
    await expect(popupSize).toBeEnabled();
    await popupSize.selectOption("small");
    await expect(optionsSize).toHaveValue("small");
    await optionsSize.selectOption("medium");
    await expect(popupSize).toHaveValue("medium");
    await popupSize.selectOption("large");
    await expect(optionsSize).toHaveValue("large");
    expect(await extensionStorage.get()).toMatchObject({
      ...existingPreferences,
      cfHideHomeAds: true,
      cfHideHomePromotions: true,
      cfCompactHomeGrid: true,
      cfCompactHomeSize: "large"
    });

    await extensionPage.reload();
    await popupPage.reload();
    await expect(popupSize).toBeVisible();
    await expect(optionsSize).toHaveValue("large");
    await expect(popupSize).toHaveValue("large");
    for (const name of labels) {
      const optionsToggle = extensionPage.getByRole("checkbox", { name, exact: true });
      const popupToggle = popupPage.getByRole("checkbox", { name, exact: true });
      await expect(optionsToggle).toBeChecked();
      await expect(popupToggle).toBeChecked();
      await optionsToggle.locator("..").click();
      await expect(optionsToggle).not.toBeChecked();
      await expect(popupToggle).not.toBeChecked();
    }
    await expect(optionsSize).toBeDisabled();
    await expect(popupSize).toBeHidden();
    await expect(popupSize).toBeDisabled();
    expect(await extensionStorage.get()).toMatchObject({
      ...existingPreferences,
      cfHideHomeAds: false,
      cfHideHomePromotions: false,
      cfCompactHomeGrid: false,
      cfCompactHomeSize: "large"
    });
    await popupPage.close();
  });

  test("an unsupported thumbnail size falls back to medium in both controls", async ({
    extensionContext, extensionId, extensionPage, extensionStorage
  }) => {
    await extensionStorage.set({ cfCompactHomeGrid: true, cfCompactHomeSize: "unsupported" });
    const options = new OptionsPage(extensionPage, extensionId);
    await options.open();
    const popupPage = await extensionContext.newPage();
    const popup = new PopupPage(popupPage, extensionId);
    await popup.open();
    const optionsSize = extensionPage.getByRole("combobox", { name: "Thumbnail size" });
    const popupSize = popupPage.getByRole("combobox", { name: "Thumbnail size" });
    await expect(optionsSize).toBeEnabled();
    await expect(popupSize).toBeEnabled();
    await expect(optionsSize).toHaveValue("medium");
    await expect(popupSize).toHaveValue("medium");
    await optionsSize.selectOption("small");
    await expect(popupSize).toHaveValue("small");
    await extensionStorage.set({ cfCompactHomeSize: "unsupported" });
    await expect(optionsSize).toHaveValue("medium");
    await expect(popupSize).toHaveValue("medium");
    await popupPage.close();
  });

  test("options validates and manually blocks a YouTube handle", async ({
    extensionId,
    extensionPage,
    extensionStorage
  }) => {
    const options = new OptionsPage(extensionPage, extensionId);
    await options.open();

    const input = extensionPage.getByLabel("Block by handle or channel URL");
    await input.fill("not a handle");
    await extensionPage.getByRole("button", { name: "Block creator" }).click();
    await expect(extensionPage.locator("#toast")).toContainText("Enter a valid YouTube handle");
    await expect(extensionPage.locator("#blockedCount")).toHaveText("0");

    await input.fill("youtube.com/@ManualCreator/videos");
    await extensionPage.getByRole("button", { name: "Block creator" }).click();
    await expect(extensionPage.locator("#blockedCount")).toHaveText("1");
    await expect(extensionPage.locator("#blockList .block-list__name"))
      .toHaveText("manualcreator");

    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{ key: string; displayName: string }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels).toEqual([
      expect.objectContaining({ key: "handle:@manualcreator", displayName: "manualcreator" })
    ]);

    await input.fill("@ManualCreator");
    await extensionPage.getByRole("button", { name: "Block creator" }).click();
    await expect(extensionPage.locator("#toast")).toContainText("already blocked");
    await expect(extensionPage.locator("#blockedCount")).toHaveText("1");
  });

  test("exports a valid private block-list backup", async ({
    extensionId,
    extensionPage,
    extensionStorage
  }) => {
    await extensionStorage.set({
      cfBlockedChannels: [blockedCreator("@alpha", "Alpha Creator")]
    });
    const options = new OptionsPage(extensionPage, extensionId);
    await options.open();

    const downloadPromise = extensionPage.waitForEvent("download");
    await extensionPage.getByRole("button", { name: "Export" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^channelfence-block-list-\d{4}-\d{2}-\d{2}\.json$/);
    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.from(chunk));
    }
    const payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    expect(payload).toMatchObject({ product: "ChannelFence", formatVersion: 1 });
    expect(payload.blockedChannels[0].displayName).toBe("alpha");
  });
});
