import {
  blockedCreator,
  expect,
  legacyBlockedCreator,
  test
} from "../fixtures/extension.fixture";
import {
  channelHeader,
  channelTabLockup,
  comment,
  courseLockup,
  creatorCard,
  promotedHomeCard,
  modernChannelHeaderWithCommunityLink,
  rightRailLockup,
  shortsShelf,
  watchOwner,
  watchOwners
} from "../fixtures/youtube-fixtures";
import { YouTubeSurfacePage } from "../pages/youtube-surface.page";
import { readNativeLockupCreator } from "../fixtures/native-lockup-creator";

test.describe("YouTube surfaces and menus", () => {
  test("does not report a search result as the current page creator", async ({
    extensionPage,
    serviceWorker
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(creatorCard({
      displayName: "First Search Creator",
      handle: "@first-search-creator",
      id: "first-search-result",
      tag: "ytd-video-renderer"
    }), "/results?search_query=fixture");

    const response = await serviceWorker.evaluate(async () => {
      const extensionChrome = (globalThis as unknown as {
        chrome: {
          tabs: {
            query(query: Record<string, never>): Promise<Array<{ id?: number }>>;
            sendMessage(tabId: number, message: { type: string }): Promise<{
              ok: boolean;
              refs: unknown[];
            }>;
          };
        };
      }).chrome;
      const tabs = await extensionChrome.tabs.query({});
      for (const tab of tabs) {
        if (!tab.id) {
          continue;
        }
        try {
          return await extensionChrome.tabs.sendMessage(tab.id, {
            type: "CF_GET_PAGE_CONTEXT"
          });
        } catch {
          // Non-YouTube tabs do not have the ChannelFence content script.
        }
      }
      throw new Error("Could not find the YouTube fixture tab");
    });

    expect(response.ok).toBe(false);
    expect(response.refs).toEqual([]);
  });

  test("adds a themed ChannelFence action to a feed three-dot menu", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(creatorCard({
      displayName: "Menu Creator",
      handle: "@menucreator",
      id: "menu-card"
    }));

    const menuItem = await youtube.openCreatorMenu("menu-card-menu", "rgb(241, 241, 241)");
    await expect(menuItem).toContainText("ChannelFence: Block");
    await expect(menuItem).toHaveCSS("color", "rgb(241, 241, 241)");
    await menuItem.click();

    const stored = await extensionStorage.get<{ cfBlockedChannels: Array<{ displayName: string }> }>(
      "cfBlockedChannels"
    );
    expect(stored.cfBlockedChannels).toHaveLength(1);
    expect(stored.cfBlockedChannels[0].displayName).toBe("menucreator");
  });

  test("adds the ChannelFence action to the watch-page three-dot menu", async ({ extensionPage }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(watchOwner("Watch Creator", "@watchcreator"), "/watch?v=fixture-video");

    const menuItem = await youtube.openCreatorMenu("watch-menu");
    await expect(menuItem).toContainText("ChannelFence: Block");
  });

  test("rebinds a reused YouTube menu to the newly selected card", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      creatorCard({
        displayName: "First Menu Creator",
        handle: "@first-menu-creator",
        id: "first-reused-menu"
      }),
      creatorCard({
        displayName: "Second Menu Creator",
        handle: "@second-menu-creator",
        id: "second-reused-menu"
      })
    ].join(""));

    await youtube.openCreatorMenu("first-reused-menu-menu");
    await expect(extensionPage.locator(".cf-menu-item"))
      .toHaveAttribute("aria-label", "Block First Menu Creator with ChannelFence");

    const secondTrigger = extensionPage.getByTestId("second-reused-menu-menu");
    await secondTrigger.dispatchEvent("pointerdown");
    await secondTrigger.click();
    const reboundAction = extensionPage.locator(".cf-menu-item");
    await expect(reboundAction)
      .toHaveAttribute("aria-label", "Block Second Menu Creator with ChannelFence");
    await reboundAction.click();

    await expect(youtube.card("first-reused-menu")).toBeVisible();
    await expect(youtube.card("second-reused-menu")).toBeHidden();
    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{ displayName: string }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels[0].displayName).toBe("second-menu-creator");
  });

  test("ignores sponsored Home cells between creator recommendations", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      creatorCard({
        displayName: "Creator Above Shorts",
        handle: "@creator-above-shorts",
        id: "creator-above-shorts"
      }),
      promotedHomeCard("Fixture Advertiser", "home-promotion"),
      creatorCard({
        displayName: "Creator Below Shorts",
        handle: "@creator-below-shorts",
        id: "creator-below-shorts"
      })
    ].join(""));

    await expect(youtube.blockButton("creator-above-shorts")).toBeVisible();
    await expect(youtube.blockButton("creator-below-shorts")).toBeVisible();
    const promotion = youtube.card("home-promotion");
    await expect(promotion).toBeVisible();
    await expect(promotion.locator(".cf-block-button")).toHaveCount(0);

    await youtube.openCreatorMenu("creator-above-shorts-menu");
    await expect(extensionPage.locator(".cf-menu-item")).toHaveCount(1);
    const promotionMenu = extensionPage.getByTestId("home-promotion-menu");
    await promotionMenu.dispatchEvent("pointerdown");
    await promotionMenu.click();
    await expect(extensionPage.locator(".cf-menu-item")).toHaveCount(0);

    await youtube.blockButton("creator-below-shorts").click();
    await expect(youtube.card("creator-below-shorts")).toBeHidden();
    await expect(promotion).toBeVisible();
    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{ displayName: string }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels).toEqual([
      expect.objectContaining({ displayName: "creator-below-shorts" })
    ]);
  });

  test("adds a search-result block control when YouTube fills the owner link late", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    const delayedCard = creatorCard({
      displayName: "Late Search Creator",
      handle: "@late-search",
      mentionedHandle: "@description-guest",
      id: "late-search",
      tag: "ytd-video-renderer"
    }).replace('href="/@late-search"', "");
    await youtube.open(delayedCard, "/results?search_query=late");

    await expect(youtube.blockButton("late-search")).toHaveCount(0);
    await extensionPage.getByTestId("late-search").locator("ytd-channel-name a")
      .evaluate((anchor) => anchor.setAttribute("href", "/@late-search"));
    await expect(youtube.blockButton("late-search")).toBeVisible();
    await youtube.blockButton("late-search").click();

    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{ aliases: string[]; displayName: string }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels[0]).toMatchObject({
      aliases: ["handle:@late-search"],
      displayName: "late-search"
    });
  });

  test("does not treat a channel mentioned in a search description as the uploader", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(creatorCard({
      displayName: "Search Uploader",
      handle: "@search-uploader",
      id: "search-with-mention",
      mentionedHandle: "@description-guest",
      tag: "ytd-video-renderer"
    }), "/results?search_query=collaboration");

    await youtube.blockButton("search-with-mention").click();
    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{ aliases: string[] }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels[0].aliases).toEqual(["handle:@search-uploader"]);
  });

  test("uses the visible search byline instead of YouTube's hidden legacy byline", async ({
    extensionPage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(`
      <ytd-video-renderer data-testid="modern-search-result">
        <div style="display: none">
          <ytd-channel-name id="channel-name">
            <a href="/@modern-search">Modern Search Creator</a>
          </ytd-channel-name>
        </div>
        <div id="channel-info" style="display: none">
          <a id="channel-thumbnail" href="/@modern-search" aria-label="Go to channel Modern Search Creator"></a>
          <ytd-channel-name id="channel-name">
            <a href="/@modern-search">Modern Search Creator</a>
          </ytd-channel-name>
        </div>
      </ytd-video-renderer>
    `, "/results?search_query=modern");

    const result = youtube.card("modern-search-result");
    await expect(result.locator(".cf-block-button")).toHaveCount(1);
    await expect(result.locator(".cf-block-button")).toBeHidden();
    await result.locator("#channel-info").evaluate((channelInfo) => {
      channelInfo.removeAttribute("style");
      document.dispatchEvent(new Event("yt-page-data-updated", { bubbles: true }));
    });
    await expect(result.getByRole("button", { name: "Block Modern Search Creator" })).toBeVisible();
  });

  test("keeps one header control and suppresses redundant channel Home controls", async ({
    extensionId,
    extensionPage,
    extensionStorage
  }) => {
    await extensionStorage.set({ cfSeasonalDecorations: false });
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      channelHeader("Fixture Creator", "@fixturecreator"),
      channelTabLockup({
        displayName: "Fixture Creator",
        id: "channel-home-one",
        includeAvatar: true
      }),
      channelTabLockup({
        displayName: "Fixture Creator",
        id: "channel-home-two",
        includeAvatar: true
      }),
      channelTabLockup({
        avatarHidden: true,
        displayName: "Fixture Creator",
        id: "channel-home-hidden-avatar",
        includeAvatar: true
      }),
      channelTabLockup({
        displayName: "Guest Creator",
        id: "channel-home-guest",
        includeAvatar: true
      })
    ].join(""), "/@fixturecreator");

    const headerButton = youtube.card("channel-header").locator(".cf-block-button");
    await expect(headerButton).toHaveCount(1);
    await expect(headerButton).toHaveClass(/\bcf-channel-header-block\b/);
    await expect(headerButton.locator(".cf-channel-header-block__icon")).toHaveAttribute(
      "src",
      `chrome-extension://${extensionId}/assets/icons/channelfence-48.png`
    );
    await expect(headerButton.locator(".cf-block-button__symbol")).toHaveCount(0);
    for (const id of [
      "channel-home-one",
      "channel-home-two",
      "channel-home-hidden-avatar"
    ]) {
      await expect(youtube.blockButton(id)).toHaveCount(0);
    }
    await expect(youtube.blockButton("channel-home-guest")).toHaveCount(1);
    await expect(youtube.blockButton("channel-home-guest"))
      .toHaveAttribute("aria-label", "Block Guest Creator");
    const labels = await extensionPage.locator(".cf-block-button")
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label") || ""));
    expect(labels.filter((label) => /\b(?:views?|ago)\b/i.test(label))).toEqual([]);

    for (let iteration = 1; iteration <= 4; iteration += 1) {
      await extensionPage.evaluate((value) => {
        const card = document.querySelector('[data-testid="channel-home-one"]');
        const views = card?.querySelector('[data-testid="channel-home-one-views"]');
        const age = card?.querySelector('[data-testid="channel-home-one-age"]');
        if (views) views.textContent = `${value * 10}K views`;
        if (age) age.textContent = `${value} days ago`;
        document.dispatchEvent(new Event("yt-page-data-updated", { bubbles: true }));
      }, iteration);
      await expect(youtube.blockButton("channel-home-one")).toHaveCount(0);
      await expect(youtube.card("channel-header").locator(".cf-block-button")).toHaveCount(1);
    }
  });

  test("uses the route handle and channel title instead of unrelated header links", async ({
    extensionPage,
    extensionStorage,
    serviceWorker
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(
      modernChannelHeaderWithCommunityLink("Mylo the Cat", "@hiddentracktv2"),
      "/@hiddentracktv2"
    );

    const header = youtube.card("modern-channel-header");
    const button = header.locator(".cf-channel-header-block");
    await expect(button).toHaveCount(1);
    await expect(button).toHaveAttribute("aria-label", "Block Mylo the Cat");
    await expect(button).toHaveAttribute("data-cf-identity", "handle:@hiddentracktv2");
    await expect(header.getByRole("button", { name: /Community/ })).toHaveCount(0);

    const response = await serviceWorker.evaluate(async () => {
      const extensionChrome = (globalThis as unknown as {
        chrome: {
          tabs: {
            query(query: Record<string, never>): Promise<Array<{ id?: number }>>;
            sendMessage(tabId: number, message: { type: string }): Promise<{
              displayName: string;
              owners: Array<{ displayName: string; refs: Array<{ key: string }> }>;
              refs: Array<{ key: string }>;
            }>;
          };
        };
      }).chrome;
      const tabs = await extensionChrome.tabs.query({});
      for (const tab of tabs) {
        if (!tab.id) continue;
        try {
          return await extensionChrome.tabs.sendMessage(tab.id, {
            type: "CF_GET_PAGE_CONTEXT"
          });
        } catch {
          // Ignore extension pages without a YouTube content script.
        }
      }
      throw new Error("Could not find the YouTube fixture tab");
    });
    expect(response.displayName).toBe("Mylo the Cat");
    expect(response.refs.map((ref) => ref.key)).toEqual(["handle:@hiddentracktv2"]);
    expect(response.owners).toEqual([{
      displayName: "Mylo the Cat",
      refs: [{
        key: "handle:@hiddentracktv2",
        type: "handle",
        url: "https://www.youtube.com/@hiddentracktv2",
        value: "@hiddentracktv2"
      }]
    }]);

    await button.click();
    await expect(extensionPage.locator("#cf-hard-block-overlay"))
      .toContainText("hiddentracktv2 is on your ChannelFence block list.");
    await expect(extensionPage.locator("#cf-hard-block-overlay"))
      .not.toContainText("Community is on your ChannelFence block list.");

    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{
        aliases: string[];
        displayName: string;
        key: string;
        url: string;
      }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels).toHaveLength(1);
    expect(stored.cfBlockedChannels[0]).toMatchObject({
      aliases: ["handle:@hiddentracktv2"],
      displayName: "hiddentracktv2",
      key: "handle:@hiddentracktv2",
      url: "https://www.youtube.com/@hiddentracktv2"
    });
  });

  test("synthesizes a channel identity when the header has no owner anchor", async ({
    extensionPage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(
      modernChannelHeaderWithCommunityLink("Mylo the Cat", "@hiddentracktv2", false),
      "/@hiddentracktv2"
    );

    const header = youtube.card("modern-channel-header");
    await expect(header.locator(".cf-channel-header-block")).toHaveCount(1);
    await expect(header.locator(".cf-channel-header-block"))
      .toHaveAttribute("aria-label", "Block Mylo the Cat");
    await expect(header.locator(".cf-channel-header-block"))
      .toHaveAttribute("data-cf-identity", "handle:@hiddentracktv2");
  });

  test("stores and displays the route handle instead of the mutable channel title", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(
      modernChannelHeaderWithCommunityLink("Roku Jones", "@rokujones"),
      "/@rokujones"
    );

    await youtube.card("modern-channel-header").locator(".cf-channel-header-block").click();
    await expect(extensionPage.locator("#cf-hard-block-overlay"))
      .toContainText("rokujones is on your ChannelFence block list.");
    await expect(extensionPage.locator("#cf-hard-block-overlay"))
      .not.toContainText("Roku Jones is on your ChannelFence block list.");

    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{
        aliases: string[];
        displayName: string;
        key: string;
        nameAliases: string[];
      }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels).toEqual([
      expect.objectContaining({
        aliases: ["handle:@rokujones"],
        displayName: "rokujones",
        key: "handle:@rokujones",
        nameAliases: ["Roku Jones"]
      })
    ]);
  });

  test("repairs a legacy channel title to the canonical handle label", async ({
    extensionPage,
    extensionStorage
  }) => {
    await extensionStorage.set({
      cfBlockedChannels: [legacyBlockedCreator("@hiddentracktv2", "Community")]
    });
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(
      modernChannelHeaderWithCommunityLink("Mylo the Cat", "@hiddentracktv2"),
      "/@hiddentracktv2"
    );

    await expect(extensionPage.locator("#cf-hard-block-overlay"))
      .toContainText("hiddentracktv2 is on your ChannelFence block list.");
    await expect(extensionPage.locator("#cf-hard-block-overlay"))
      .not.toContainText("Community is on your ChannelFence block list.");
    await expect.poll(async () => {
      const stored = await extensionStorage.get<{
        cfBlockedChannels: Array<{ displayName: string; key: string; nameAliases: string[] }>;
      }>("cfBlockedChannels");
      return stored.cfBlockedChannels[0];
    }).toMatchObject({
      displayName: "hiddentracktv2",
      nameAliases: ["Mylo the Cat"],
      key: "handle:@hiddentracktv2"
    });
  });

  test("retains a different stable creator even when its display name matches the page", async ({
    extensionPage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      channelHeader("Fixture Creator", "@fixturecreator"),
      creatorCard({
        displayName: "Fixture Creator",
        handle: "@different-fixture-creator",
        id: "same-name-different-channel"
      })
    ].join(""), "/@fixturecreator");

    await expect(youtube.card("channel-header").locator(".cf-block-button")).toHaveCount(1);
    await expect(youtube.blockButton("same-name-different-channel")).toHaveCount(1);
    await expect(youtube.blockButton("same-name-different-channel"))
      .toHaveAttribute("aria-label", "Block Fixture Creator");
  });

  test("reconciles a reused channel card when its creator changes", async ({
    extensionPage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      channelHeader("Fixture Creator", "@fixturecreator"),
      creatorCard({
        displayName: "Guest Creator",
        handle: "@guestcreator",
        id: "reused-channel-card"
      })
    ].join(""), "/@fixturecreator");

    await expect(youtube.blockButton("reused-channel-card")).toHaveCount(1);
    await extensionPage.evaluate(() => {
      const anchor = document.querySelector(
        '[data-testid="reused-channel-card"] ytd-channel-name a'
      );
      anchor?.setAttribute("href", "/@fixturecreator");
      anchor?.setAttribute("aria-label", "Fixture Creator");
      if (anchor) anchor.textContent = "Fixture Creator";
      document.dispatchEvent(new Event("yt-page-data-updated", { bubbles: true }));
    });
    await expect(youtube.blockButton("reused-channel-card")).toHaveCount(0);

    await extensionPage.evaluate(() => {
      const anchor = document.querySelector(
        '[data-testid="reused-channel-card"] ytd-channel-name a'
      );
      anchor?.setAttribute("href", "/@guestcreator");
      anchor?.setAttribute("aria-label", "Guest Creator");
      if (anchor) anchor.textContent = "Guest Creator";
      document.dispatchEvent(new Event("yt-page-data-updated", { bubbles: true }));
    });
    await expect(youtube.blockButton("reused-channel-card")).toHaveCount(1);
    await expect(youtube.blockButton("reused-channel-card"))
      .toHaveAttribute("aria-label", "Block Guest Creator");
  });

  test("keeps only the other creator control on a channel-page collaboration", async ({
    extensionPage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      channelHeader("Fixture Creator", "@fixturecreator"),
      `<ytd-rich-item-renderer data-testid="channel-collaboration">
        <a href="/watch?v=channel-collaboration">Collaboration video</a>
        <ytd-channel-name id="channel-name">
          <a href="/@fixturecreator">Fixture Creator</a>
          <a href="/@guestcreator">Guest Creator</a>
        </ytd-channel-name>
      </ytd-rich-item-renderer>`,
      comment({
        displayName: "Fixture Creator",
        handle: "@fixturecreator",
        id: "same-channel-comment"
      })
    ].join(""), "/@fixturecreator");

    const collaboration = youtube.card("channel-collaboration");
    await expect(collaboration.locator(".cf-block-button")).toHaveCount(1);
    await expect(collaboration.getByRole("button", { name: "Block Guest Creator" }))
      .toBeVisible();
    await expect(youtube.blockButton("same-channel-comment")).toHaveCount(1);
  });

  test("keeps own compact Shorts header-only while retaining guest controls", async ({
    extensionPage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      channelHeader("Fixture Creator", "@fixturecreator"),
      shortsShelf(),
      `<ytm-shorts-lockup-view-model-v2 data-testid="guest-compact-short">
        <a id="avatar-link" href="/@guestcreator">Guest Creator</a>
        <a href="/shorts/guest-compact-one">Guest compact Short</a>
        <div class="shortsLockupViewModelHostOutsideMetadataMenu">
          <button aria-label="More actions">More</button>
        </div>
      </ytm-shorts-lockup-view-model-v2>`
    ].join(""), "/@fixturecreator/shorts");

    await expect(youtube.card("channel-header").locator(".cf-block-button")).toHaveCount(1);
    await expect(youtube.blockButton("compact-short")).toHaveCount(0);
    await expect(youtube.blockButton("guest-compact-short")).toHaveCount(1);
  });

  test("refreshes channel identity during client-side channel navigation", async ({
    extensionPage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      channelHeader("Fixture Creator", "@fixturecreator"),
      creatorCard({
        displayName: "Fixture Creator",
        handle: "@fixturecreator",
        id: "previous-channel-card"
      })
    ].join(""), "/@fixturecreator");

    await expect(youtube.blockButton("previous-channel-card")).toHaveCount(0);
    await extensionPage.evaluate(() => {
      document.dispatchEvent(new Event("yt-navigate-start", { bubbles: true }));
      history.pushState({}, "", "/@guestcreator");
      const header = document.querySelector('[data-testid="channel-header"]');
      const title = header?.querySelector("h1");
      const anchor = header?.querySelector("a");
      if (title) title.textContent = "Guest Creator";
      anchor?.setAttribute("href", "/@guestcreator");
      if (anchor) anchor.textContent = "@guestcreator";
      document.dispatchEvent(new Event("yt-navigate-finish", { bubbles: true }));
    });

    await expect(youtube.card("channel-header").locator(".cf-block-button")).toHaveCount(1);
    await expect(youtube.card("channel-header").locator(".cf-block-button"))
      .toHaveAttribute("data-cf-identity", "handle:@guestcreator");
    await expect(youtube.blockButton("previous-channel-card")).toHaveCount(1);
    await expect(youtube.blockButton("previous-channel-card"))
      .toHaveAttribute("aria-label", "Block Fixture Creator");
  });

  test("does not mistake channel Videos statistics for creator identities", async ({
    extensionPage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      channelHeader("Fixture Creator", "@fixturecreator"),
      channelTabLockup({
        displayName: "Fixture Creator",
        id: "channel-videos-card",
        includeAvatar: false
      })
    ].join(""), "/@fixturecreator/videos");

    await expect(youtube.card("channel-header").locator(".cf-block-button")).toHaveCount(1);
    await expect(youtube.blockButton("channel-videos-card")).toHaveCount(0);

    for (let iteration = 1; iteration <= 4; iteration += 1) {
      await extensionPage.evaluate((value) => {
        const card = document.querySelector('[data-testid="channel-videos-card"]');
        const views = card?.querySelector('[data-testid="channel-videos-card-views"]');
        const age = card?.querySelector('[data-testid="channel-videos-card-age"]');
        if (views) views.textContent = `${value},001 views`;
        if (age) age.textContent = `${value} hours ago`;
        document.dispatchEvent(new Event("yt-page-data-updated", { bubbles: true }));
      }, iteration);
      await expect(youtube.blockButton("channel-videos-card")).toHaveCount(0);
      await expect(youtube.card("channel-header").locator(".cf-block-button")).toHaveCount(1);
    }
  });

  test("does not mistake abbreviated channel Videos statistics for creator identities", async ({
    extensionPage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    const statistics = [
      { views: "8", age: "16h ago", ageLabel: "16 hours ago" },
      { views: "10", age: "5d ago", ageLabel: "5 days ago" },
      { views: "16", age: "2w ago", ageLabel: "2 weeks ago" },
      { views: "26", age: "3mo ago", ageLabel: "3 months ago" },
      { views: "1.2K", age: "4y ago", ageLabel: "4 years ago" },
      { views: "8", age: "30m ago", ageLabel: "30 minutes ago" },
      { views: "8", age: "45s ago", ageLabel: "45 seconds ago" }
    ];
    await youtube.open([
      channelHeader("Fixture Creator", "@fixturecreator"),
      ...statistics.map((compactStatistics, index) => channelTabLockup({
        compactStatistics,
        displayName: "Fixture Creator",
        id: `compact-statistics-${index}`,
        includeAvatar: false
      }))
    ].join(""), "/@fixturecreator/videos");

    await expect(youtube.card("channel-header").locator(".cf-block-button")).toHaveCount(1);
    await expect(extensionPage.locator("ytd-rich-item-renderer .cf-block-button"))
      .toHaveCount(0);
  });

  test("retains avatar and text creator controls beside abbreviated video statistics", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      channelHeader("Fixture Creator", "@fixturecreator"),
      channelTabLockup({
        compactStatistics: { views: "8", age: "16h ago", ageLabel: "16 hours ago" },
        displayName: "Studio 8",
        id: "guest-avatar-with-compact-statistics",
        includeAvatar: true
      }),
      `<yt-lockup-view-model data-testid="text-creator-with-compact-statistics">
        <a href="/watch?v=text-creator">Guest video</a>
        <yt-content-metadata-view-model>
          <div class="ytContentMetadataViewModelMetadataRow">
            <span role="text">Studio 16h</span>
          </div>
          <div class="ytContentMetadataViewModelMetadataRow">
            <span role="text" aria-label="10 views">10</span>
            <span aria-hidden="true"> </span>
            <span role="text" aria-label="5 days ago">5d ago</span>
          </div>
        </yt-content-metadata-view-model>
      </yt-lockup-view-model>`
    ].join(""), "/@fixturecreator/videos");

    await expect(youtube.blockButton("guest-avatar-with-compact-statistics"))
      .toHaveAttribute("aria-label", "Block Studio 8");
    const textCreatorButton = youtube.blockButton("text-creator-with-compact-statistics");
    await expect(textCreatorButton).toHaveAttribute("aria-label", "Block Studio 16h");
    await textCreatorButton.click();
    await expect(youtube.card("text-creator-with-compact-statistics")).toBeHidden();
    await expect.poll(async () => {
      const stored = await extensionStorage.get<{
        cfBlockedChannels: Array<{ displayName: string; key: string }>;
      }>("cfBlockedChannels");
      return stored.cfBlockedChannels;
    }).toEqual([expect.objectContaining({ displayName: "Studio 16h", key: "name:studio 16h" })]);
    await expect(youtube.card("guest-avatar-with-compact-statistics")).toBeVisible();
  });

  test("offers independent block controls for every collaboration owner", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(watchOwners([
      { displayName: "Channel Five", handle: "@channel-five" },
      { displayName: "All Gas No Brakes", handle: "@all-gas-no-brakes" }
    ]), "/watch?v=collaboration");

    const owner = extensionPage.locator("ytd-watch-metadata #owner");
    await expect(owner.locator(".cf-block-button")).toHaveCount(2);
    await expect(owner.getByRole("button", { name: "Block Channel Five" })).toBeVisible();
    await expect(owner.getByRole("button", { name: "Block All Gas No Brakes" })).toBeVisible();

    const menuItems = await youtube.openCreatorMenuItems("watch-menu");
    await expect(menuItems).toHaveCount(2);
    await expect(menuItems.nth(0)).toContainText("ChannelFence: Block Channel Five");
    await expect(menuItems.nth(1)).toContainText("ChannelFence: Block All Gas No Brakes");
    await menuItems.nth(0).click();

    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{ aliases: string[]; displayName: string }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels).toEqual([
      expect.objectContaining({
        aliases: ["handle:@channel-five"],
        displayName: "channel-five"
      })
    ]);
  });

  test("adds a linkless block control when YouTube fills the creator label late", async ({
    extensionPage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    const delayedLockup = rightRailLockup({
      displayName: "Late Label Creator",
      id: "late-label"
    }).replace(
      'aria-label="Go to channel Late Label Creator"',
      'aria-label=""'
    ).replace(
      '>Late Label Creator</span>',
      '></span>'
    );
    await youtube.open(delayedLockup, "/watch?v=late-label-fixture");

    const card = youtube.card("late-label");
    await expect(card.locator(".cf-block-button")).toHaveCount(0);
    await card.locator("[role='button'][aria-label='']").evaluate((avatar) => {
      avatar.setAttribute("aria-label", "Go to channel Late Label Creator");
    });
    await expect(card.getByRole("button", { name: "Block Late Label Creator" }))
      .toBeVisible();
  });

  test("hides a live-style collaboration when a linkless collaborator is blocked", async ({
    extensionPage,
    extensionStorage
  }) => {
    await extensionStorage.set({
      cfBlockedChannels: [blockedCreator("@mrbeast", "MrBeast")]
    });
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(`
      <ytd-video-renderer data-testid="live-collaboration">
        <div id="channel-info">
          <a id="channel-thumbnail" href="/@MrBeast2" aria-label="Go to channel MrBeast 2"></a>
          <yt-avatar-stack-view-model aria-label="Collaboration channels"></yt-avatar-stack-view-model>
          <div id="attributed-channel-name">MrBeast 2 and MrBeast</div>
        </div>
      </ytd-video-renderer>
    `, "/results?search_query=mrbeast");

    await expect(youtube.card("live-collaboration")).toBeHidden();
  });

  test("does not name-match a linked collaboration owner with a different handle", async ({
    extensionPage,
    extensionStorage
  }) => {
    await extensionStorage.set({
      cfBlockedChannels: [blockedCreator("@alpha", "Same Name")]
    });
    const youtube = new YouTubeSurfacePage(extensionPage);
    const collaborationCard = (id: string, handle: string) => `
      <ytd-video-renderer data-testid="${id}">
        <div id="channel-info">
          <a id="channel-thumbnail" href="/${handle}" aria-label="Go to channel Same Name">
            Same Name
          </a>
          <yt-avatar-stack-view-model aria-label="Collaboration channels">
          </yt-avatar-stack-view-model>
          <div id="attributed-channel-name">Same Name and Guest Creator</div>
        </div>
      </ytd-video-renderer>`;
    await youtube.open([
      collaborationCard("different-linked-collaborator", "@beta"),
      collaborationCard("blocked-linked-collaborator", "@alpha")
    ].join(""), "/results?search_query=collaborations");

    await expect(youtube.card("different-linked-collaborator")).toBeVisible();
    await expect(youtube.card("blocked-linked-collaborator")).toBeHidden();
  });

  test("blocks linkless right-rail recommendations with the inline button", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      rightRailLockup({ displayName: "Right Rail Creator", id: "rail-one" }),
      rightRailLockup({ displayName: "Right Rail Creator", id: "rail-two" })
    ].join(""), "/watch?v=fixture-video");

    await expect(youtube.blockButton("rail-one")).toHaveCount(1);
    await expect(youtube.blockButton("rail-two")).toHaveCount(1);
    await expect(youtube.blockButton("rail-one")).toBeVisible();
    await youtube.blockButton("rail-one").click();
    await expect(youtube.card("rail-one")).toBeHidden();
    await expect(youtube.card("rail-two")).toBeHidden();

    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{ aliases: string[]; displayName: string }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels[0]).toMatchObject({
      aliases: ["name:right rail creator"],
      displayName: "Right Rail Creator"
    });
  });

  test("blocks movie recommendations by their native creator instead of genre metadata", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      rightRailLockup({ displayName: "YouTube Movies", metadataText: "Music 2024", id: "movie-one" }),
      rightRailLockup({ displayName: "YouTube Movies", metadataText: "Drama 2023", id: "movie-two" }),
      rightRailLockup({ displayName: "Other Movie Channel", metadataText: "Music 2024", id: "other-movie" })
    ].join(""), "/watch?v=fixture-video");

    const firstMovie = youtube.card("movie-one");
    await expect(firstMovie.locator(".ytContentMetadataViewModelMetadataText")).toHaveText("Music 2024");
    expect(await firstMovie.evaluate(readNativeLockupCreator, {
      creator: "Example Creator", goToChannel: "Go to channel Example Creator"
    })).toBe("YouTube Movies");
    await expect(youtube.blockButton("movie-one")).toHaveCount(1);
    await expect(youtube.blockButton("movie-one")).toBeVisible();
    await expect(youtube.blockButton("movie-one")).toHaveAttribute("aria-label", "Block YouTube Movies");

    const menuItem = await youtube.openCreatorMenu("movie-one-menu");
    await expect(menuItem).toHaveAttribute("aria-label", "Block YouTube Movies with ChannelFence");
    await menuItem.click();
    await expect(firstMovie).toBeHidden();
    await expect(youtube.card("movie-two")).toBeHidden();
    await expect(youtube.card("other-movie")).toBeVisible();

    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{ key: string; aliases: string[]; displayName: string }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels).toEqual([expect.objectContaining({
      key: "name:youtube movies", aliases: ["name:youtube movies"], displayName: "YouTube Movies"
    })]);
  });

  test("identifies and blocks the creator of a YouTube Course card", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      courseLockup("Course Creator", "course-one"),
      courseLockup("Course Creator", "course-two")
    ].join(""));

    const firstCourse = youtube.card("course-one");
    const button = firstCourse.getByRole("button", { name: "Block Course Creator" });
    await expect(firstCourse.locator(".cf-block-button")).toHaveCount(1);
    await expect(youtube.card("course-two").locator(".cf-block-button")).toHaveCount(1);
    await expect(button).toBeVisible();
    await button.click();
    await expect(firstCourse).toBeHidden();
    await expect(youtube.card("course-two")).toBeHidden();

    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{ aliases: string[]; displayName: string }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels[0]).toMatchObject({
      aliases: ["name:course creator"],
      displayName: "Course Creator"
    });
  });

  test("adds the ChannelFence action to a linkless right-rail three-dot menu", async ({
    extensionPage,
    extensionStorage
  }) => {
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(rightRailLockup({
      displayName: "Rail Menu Creator",
      id: "rail-menu"
    }), "/watch?v=fixture-video");

    const menuItem = await youtube.openCreatorMenu("rail-menu-menu");
    await expect(menuItem).toContainText("ChannelFence: Block");
    await menuItem.click();
    await expect(youtube.card("rail-menu")).toBeHidden();

    const stored = await extensionStorage.get<{
      cfBlockedChannels: Array<{ key: string }>;
    }>("cfBlockedChannels");
    expect(stored.cfBlockedChannels[0].key).toBe("name:rail menu creator");
  });

  test("matches a stable handle block against a linkless right-rail display name", async ({
    extensionPage,
    extensionStorage
  }) => {
    await extensionStorage.set({
      cfBlockedChannels: [blockedCreator("@right-rail", "Right Rail Creator")]
    });
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open(rightRailLockup({
      displayName: "Right Rail Creator",
      id: "known-rail"
    }), "/watch?v=fixture-video");

    await expect(youtube.card("known-rail")).toBeHidden();
  });

  test("hides blocked comments only while the comment preference is enabled", async ({
    extensionPage,
    extensionStorage
  }) => {
    await extensionStorage.set({
      cfBlockedChannels: [blockedCreator("@blockedcommenter", "Blocked Commenter")]
    });
    const youtube = new YouTubeSurfacePage(extensionPage);
    await youtube.open([
      comment({ displayName: "Blocked Commenter", handle: "@blockedcommenter", id: "blocked-comment" }),
      comment({ displayName: "Visible Commenter", handle: "@visiblecommenter", id: "visible-comment" })
    ].join(""));

    await expect(youtube.card("blocked-comment")).toBeHidden();
    await expect(youtube.card("visible-comment")).toBeVisible();

    await extensionStorage.set({ cfHideComments: false });
    await expect(youtube.card("blocked-comment")).toBeVisible();
  });
});
