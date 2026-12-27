(function initializeChannelFenceContent() {
  "use strict";

  const Shared = globalThis.ChannelFenceShared;
  const I18n = globalThis.ChannelFenceI18n;
  if (!Shared || globalThis.__channelFenceLoaded) {
    return;
  }
  globalThis.__channelFenceLoaded = true;

  const SHORTS_IDENTITY_MAX_SETTLE_MS = 4500;
  const BLOCKED_SHORT_CONTROL_WAIT_MS = 3000;
  const BLOCKED_SHORT_RETRY_MS = 250;
  const BLOCKED_SHORT_MAX_WAIT_MS = 10000;
  const SHORTS_RENDERER_SELECTOR = ":is(ytd-reel-video-renderer, ytd-reel-video-renderer-cow)";

  const CONTENT_SELECTOR = [
    "ytd-rich-item-renderer",
    "ytd-video-renderer",
    "ytd-grid-video-renderer",
    "ytd-compact-video-renderer",
    "ytd-playlist-video-renderer",
    "ytd-playlist-panel-video-renderer",
    "ytd-reel-item-renderer",
    SHORTS_RENDERER_SELECTOR,
    "ytm-shorts-lockup-view-model",
    "ytm-shorts-lockup-view-model-v2",
    "ytd-channel-renderer",
    "ytd-radio-renderer",
    "yt-lockup-view-model",
    ".yt-lockup-view-model",
    ".yt-lockup-view-model--wrapper",
    "ytm-video-with-context-renderer",
    "ytm-compact-video-renderer"
  ].join(",");

  const COMMENT_THREAD_SELECTOR = "ytd-comment-thread-renderer, ytm-comment-thread-renderer";
  const COMMENT_SELECTOR = COMMENT_THREAD_SELECTOR + ", ytd-comment-view-model";

  const MENU_POPUP_SELECTOR = [
    "ytd-menu-popup-renderer",
    "yt-sheet-view-model"
  ].join(",");

  const OFFER_RENDERER = "ytd-primetime-promo-renderer, ytd-premium-promo-renderer";
  const PROMOTED_CONTENT_SELECTOR = [
    "ytd-ad-slot-renderer",
    "ytd-in-feed-ad-layout-renderer",
    "ytd-promoted-video-renderer",
    "ytd-display-ad-renderer",
    "ytd-banner-promo-renderer",
    "ytd-statement-banner-renderer",
    "ytd-brand-video-shelf-renderer",
    "ytd-brand-video-singleton-renderer"
  ].join(",");

  const SHORTS_SHELF_SELECTOR = [
    "ytd-reel-shelf-renderer",
    "ytd-rich-shelf-renderer[is-shorts]",
    "yt-horizontal-list-renderer[is-shorts]",
    "grid-shelf-view-model"
  ].join(",");

  const SHORTS_CARD_SELECTOR = [
    "ytd-reel-item-renderer",
    "ytm-shorts-lockup-view-model",
    "ytm-shorts-lockup-view-model-v2",
    "ytd-rich-item-renderer",
    "ytd-video-renderer",
    "ytd-grid-video-renderer",
    "ytd-compact-video-renderer",
    "yt-lockup-view-model",
    ".yt-lockup-view-model",
    ".yt-lockup-view-model--wrapper",
    "ytm-video-with-context-renderer",
    "ytm-compact-video-renderer"
  ].join(",");

  const CHANNEL_ANCHOR_SELECTOR = [
    "a#avatar-link[href]",
    "ytd-channel-name a[href]",
    "#channel-name a[href]",
    "a#author-text[href]",
    "#owner-name a[href]",
    "a.yt-simple-endpoint[href^='/@']",
    "a.yt-simple-endpoint[href^='/channel/']",
    "a.yt-simple-endpoint[href^='/c/']",
    "a.yt-simple-endpoint[href^='/user/']",
    "a[href^='/@']",
    "a[href^='/channel/']",
    "a[href^='/c/']",
    "a[href^='/user/']",
    "a[href^='https://www.youtube.com/@']",
    "a[href^='https://www.youtube.com/channel/']",
    "a[href^='https://www.youtube.com/c/']",
    "a[href^='https://www.youtube.com/user/']",
    "a[href^='https://youtube.com/@']",
    "a[href^='https://youtube.com/channel/']",
    "a[href^='https://m.youtube.com/@']",
    "a[href^='https://m.youtube.com/channel/']",
    "yt-lockup-view-model a[href]",
    ".yt-lockup-view-model a[href]",
    ".yt-lockup-view-model--wrapper a[href]",
    "[class*='metadata-view-model'] a[href]"
  ].join(",");

  const OWNER_CHANNEL_ANCHOR_SELECTOR = [
    "a#avatar-link[href]",
    "ytd-channel-name a[href]",
    "#channel-name a[href]",
    "a#author-text[href]",
    "#owner-name a[href]",
    "#channel-info a[href]",
    "yt-reel-channel-bar-view-model a[href]",
    ".ytLockupMetadataViewModelAvatar a[href]",
    ".ytContentMetadataViewModelMetadataRow:first-child a[href]",
    ".yt-content-metadata-view-model__metadata-row:first-child a[href]",
    "yt-content-metadata-view-model .ytContentMetadataViewModelMetadataRow:first-child a[href]"
  ].join(",");

  const LINKLESS_LOCKUP_CREATOR_ROW_SELECTOR =
    ".ytContentMetadataViewModelMetadataRow:first-child";

  const LINKLESS_LOCKUP_AVATAR_SELECTOR =
    ".ytLockupMetadataViewModelAvatar [aria-label]:not(.cf-block-button)";

  // On movie cards the metadata can be a genre/year. The avatar names the
  // uploader in YouTube's language, independent of the extension language.
  const CHANNEL_LABELS = [
    /^Go to channel (.+)$/i,
    /^(.+) 채널로 이동$/,
    /^チャンネル「(.+)」に移動します$/,
    /^Acessar o canal (.+)$/,
    /^Перейти на канал "(.+)"$/,
    /^Ir al canal (.+)$/,
    /^Accéder à la chaîne (.+)$/,
    /^Zu Kanal „(.+)“$/,
    /^前往(?:频道|頻道):\s*(.+)$/,
    /^(.+) पर जाएं$/,
    /^Buka channel (.+)$/,
    /^(.+) চ্যানেলে যান$/,
    /^Kanala git: (.+)$/,
    /^Chuyển đến kênh (.+)$/,
    /^الانتقال إلى قناة "(.+)"$/,
    /^Vai al canale (.+)$/,
    /^Naar kanaal (.+)$/
  ];

  // YouTube's collaboration connectors, from native creator bylines. These
  // follow the page language, independently of ChannelFence's UI language.
  const COLLABORATION_CONNECTORS = {
    en: /^(?:and|&)\s+/i,
    ko: /^및\s+/,
    ja: /^、\s*/,
    pt: /^e\s+/i,
    ru: /^и\s+/i,
    es: /^(?:y|e)\s+/i,
    fr: /^et\s+/i,
    de: /^und\s+/i,
    zh: /^和\s*/,
    hi: /^और\s+/,
    id: /^dan\s+/i,
    bn: /^এবং\s+/,
    tr: /^ve\s+/i,
    vi: /^và\s+/i,
    ar: /^و\s*/,
    it: /^e\s+/i,
    nl: /^en\s+/i
  };

  const COLLABORATION_COUNTS = {
    es: /^(.*?) (?:y|e) \d+ más$/i,
    fr: /^(.*?) et \d+ autres?$/i,
    de: /^(.*?) und \d+ weitere$/i,
    pt: /^(.*?) e (?:mais \d+|\d+ mais)$/i,
    it: /^(.*?) e (?:altr[ie] \d+|\d+ altr[ie])$/i
  };

  const COMPACT_SHORTS_SELECTOR =
    "ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2";

  const WATCH_OWNER_SELECTORS = [
    "ytd-watch-metadata #owner",
    "ytd-video-owner-renderer",
    "ytm-slim-owner-renderer",
    "ytd-channel-name#channel-name"
  ];
  const PAGE_OWNER_SELECTOR = WATCH_OWNER_SELECTORS.join(",");
  const CHANNEL_PAGE_HEADER_SELECTOR = [
    "yt-page-header-renderer",
    "ytd-c4-tabbed-header-renderer #channel-header-container"
  ].join(",");
  const CHANNEL_URL_SELECTOR = "link[rel='canonical'][href], meta[property='og:url'][content]";
  const CHANNEL_ID_SELECTOR = "meta[itemprop='channelId'], meta[itemprop='identifier']";
  const GUIDE_SELECTOR = "ytd-guide-renderer, ytd-masthead";
  const MUTATION_ROOT_SELECTOR = [
    GUIDE_SELECTOR,
    CONTENT_SELECTOR,
    COMMENT_SELECTOR,
    MENU_POPUP_SELECTOR
  ].join(",");
  const SEARCH_PANEL_CARD = "ytd-watch-card-hero-video-renderer, ytd-watch-card-compact-video-renderer";
  const SHORTS_VISIBILITY_SELECTOR = [
    SEARCH_PANEL_CARD,
    SHORTS_SHELF_SELECTOR,
    SHORTS_CARD_SELECTOR,
    "ytd-rich-section-renderer",
    ".cf-hidden-shorts-by-channelfence"
  ].join(",");

  const state = {
    settingsReady: false,
    enabled: true,
    hideComments: true,
    hideHomeShorts: false,
    hideHomeAds: false,
    hideHomePromotions: false,
    restoreLikedVideos: true,
    compactHomeGrid: false,
    compactHomeSize: "medium",
    blockButtonPosition: "before",
    seasonalDecorations: true,
    brandIconPath: "",
    blocked: [],
    blockedLookup: Shared.createBlockedLookup([]),
    channelPageIdentity: null,
    currentUrl: location.href,
    previousChannelKeys: new Set(),
    scanScheduled: false,
    scanWhenVisible: false,
    mutationScanScheduled: false,
    mutationRoots: new Set(),
    mutationShortsRoots: new Set(),
    mutationRouteDirty: false,
    menuScanScheduled: false,
    navigationInProgress: false,
    pendingMenuContext: null,
    pendingTimer: null,
    blockedShortSkipKey: "",
    blockedShortSkipTimer: null,
    blockedShortAdvanceAttempted: false,
    blockedShortScrollAttempted: false,
    blockedShortScrollRecovery: null,
    blockedShortFailedOpenKey: "",
    shortsRouteSettleUntil: 0,
    shortsRouteSettleTimer: null,
    shortsRoutePreviousOwnerKeys: [],
    shortsStableOwnerKeys: [],
    shortsStableRenderer: null,
    shortsRouteRenderer: null,
    shortsOwnerMutationVersions: new WeakMap(),
    shortsRouteOwnerMutationVersion: 0,
    shortsUnresolvedRouteIdentity: "",
    shortsUnresolvedOwnerKeys: [],
    compactShortContexts: new Map(),
    compactShortLookups: new Map(),
    compactShortFailures: new Map(),
    toastTimer: null
  };

  const dismissals = globalThis.ChannelFenceDismissals({
    state, blockCreator, matchingEntry, isPromotedContentRoot, isCollaboration,
    ownerContextsFromElement, ownerSelector: OWNER_CHANNEL_ANCHOR_SELECTOR
  });

  function isShortsRoute() {
    return location.pathname === "/shorts" || location.pathname.startsWith("/shorts/");
  }

  function isWatchLikeRoute() {
    return location.pathname === "/watch" || isShortsRoute();
  }

  // YouTube can redirect /@handle/shorts to /handle/shorts. A bare path
  // alone isn't an identity, including when a previous header is still mounted.
  function vanityChannelName() {
    const match = /^\/([^/@]+)(?:\/(?:shorts|videos|streams|playlists|community|posts|featured|live|about|channels|search|podcasts|releases|store|membership|join|courses))?\/?$/.exec(location.pathname);
    if (!match) return "";
    // Decode one segment exactly once, just like a normal /@handle URL.
    const name = Shared.normalizeChannelRef("/@" + match[1])?.value.slice(1);
    if (!name || !/^[\p{L}\p{M}\p{N}._\u00b7\u30fb-]+$/u.test(name)) return "";
    return /^(?:account(?:_.*)?|feed|watch|shorts|results|playlist|gaming|premium|live|embed|channel|user|c|signin|logout|reporthistory|paid_memberships|upload|videos|hashtag|redirect|search|about|handle|settings)$/i.test(name)
      ? "" : name;
  }

  function currentChannelRef() {
    const ref = Shared.normalizeChannelRef(location.href);
    if (ref) return ref;
    const name = vanityChannelName();
    if (!name) return null;

    const expected = Shared.normalizeChannelRef("/@" + name);
    const header = channelPageHeaderForRoute(expected);
    return channelHeaderHandle(header) === expected.value ? expected : null;
  }

  function channelHeaderHandle(header) {
    if (!header) return "";
    // The handle can lose its FirstPart modifier on redirected channel tabs.
    // Prefer explicit metadata over unrelated links in the header.
    const visibleHandles = (selector) => [...header.querySelectorAll(selector)].flatMap((label) => {
      const text = label.textContent.replace(/^[\s\u061c\u200e\u200f\u2066-\u2069]+|[\s\u061c\u200e\u200f\u2066-\u2069]+$/g, "")
        .normalize("NFC").toLowerCase();
      if (!/^@\S+$/.test(text) || label.closest("[hidden], [aria-hidden='true'], #description, .description, " +
          "yt-description-preview-view-model, .ytPageHeaderViewModelDescription, yt-attribution-view-model") ||
          isHiddenWithin(header, label)) return [];
      const anchor = label.closest("a[href]");
      if (anchor && Shared.normalizeChannelRef(anchor.href)?.value !== text) return [];
      return [text];
    });
    const handles = visibleHandles(
      ".ytContentMetadataViewModelMetadataText, .ytContentMetadataViewModelMetadataTextFirstPart, " +
      "yt-content-metadata-view-model [role='text'], #channel-handle"
    );
    if (!handles.length) handles.push(...visibleHandles(
      "yt-content-metadata-view-model a[href], .ytPageHeaderViewModelTitleAndMetadata a[href], :scope > a[href]"
    ));
    return new Set(handles).size > 1 ? null : handles[0] || "";
  }

  function markWatchPending() {
    clearTimeout(state.pendingTimer);
    if (!state.enabled || state.blocked.length === 0 || !isWatchLikeRoute()) {
      document.documentElement.classList.remove("cf-watch-pending");
      return;
    }
    document.documentElement.classList.add("cf-watch-pending");
    state.pendingTimer = setTimeout(() => {
      document.documentElement.classList.remove("cf-watch-pending");
    }, 4500);
  }

  function clearWatchPending() {
    clearTimeout(state.pendingTimer);
    state.pendingTimer = null;
    document.documentElement.classList.remove("cf-watch-pending");
  }

  function holdWatchPending() {
    // With an empty list only the creator action waits for a fresh identity.
    if (!state.blocked.length) return clearWatchPending();
    clearTimeout(state.pendingTimer);
    state.pendingTimer = null;
    document.documentElement.classList.add("cf-watch-pending");
  }

  function rebuildBlockedLookup() {
    state.blockedLookup = Shared.createBlockedLookup(state.blocked);
    state.blocked = state.blockedLookup.entries;
  }

  function blockedListsEqual(left, right) {
    if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) {
      return false;
    }
    const arraysEqual = (first, second) => {
      if (!Array.isArray(first) || !Array.isArray(second) || first.length !== second.length) {
        return false;
      }
      return first.every((value, index) => value === second[index]);
    };
    return left.every((entry, index) => {
      const candidate = right[index];
      return Boolean(candidate &&
        entry.key === candidate.key &&
        entry.displayName === candidate.displayName &&
        entry.url === candidate.url &&
        entry.blockedAt === candidate.blockedAt &&
        arraysEqual(entry.aliases, candidate.aliases) &&
        arraysEqual(entry.nameAliases, candidate.nameAliases) &&
        arraysEqual(entry.shortPaths, candidate.shortPaths));
    });
  }

  function requestActionUpdate() {
    chrome.runtime.sendMessage({ type: "CF_SYNC_ACTION" }).catch(() => undefined);
  }

  async function loadState() {
    const values = await chrome.storage.local.get(Object.keys(Shared.DEFAULTS));
    state.enabled = values[Shared.STORAGE.enabled] !== false;
    state.hideComments = values[Shared.STORAGE.hideComments] !== false;
    state.hideHomeShorts = values[Shared.STORAGE.hideHomeShorts] === true;
    state.hideHomeAds = values[Shared.STORAGE.hideHomeAds] === true;
    state.restoreLikedVideos = values[Shared.STORAGE.restoreLikedVideos] !== false;
    state.hideHomePromotions = values[Shared.STORAGE.hideHomePromotions] === true;
    state.compactHomeGrid = values[Shared.STORAGE.compactHomeGrid] === true;
    state.compactHomeSize = ["small", "large"].includes(values[Shared.STORAGE.compactHomeSize])
      ? values[Shared.STORAGE.compactHomeSize] : "medium";
    state.blockButtonPosition = values[Shared.STORAGE.blockButtonPosition] === "after" ? "after" : "before";
    state.seasonalDecorations = values[Shared.STORAGE.seasonalDecorations] !== false;
    state.blocked = values[Shared.STORAGE.blocked] || [];
    rebuildBlockedLookup();
  }

  async function initializeState() {
    await I18n.ready;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        await loadState();
        state.settingsReady = true;
        markWatchPending();
        requestActionUpdate();
        scheduleScan();
        return;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 150 * (attempt + 1)));
      }
    }
    // Controls must not save an empty fallback over a block list we could not
    // read. Leave the page usable if the initial settings remain unavailable.
    clearWatchPending();
  }

  function channelAnchorsFromElement(root) {
    if (!root || typeof root.querySelectorAll !== "function") {
      return [];
    }

    // A thread contains its replies. Only the parent author can hide the whole thread.
    const thread = root.matches?.(COMMENT_THREAD_SELECTOR);
    const normalizedAnchors = (selector) => [...root.querySelectorAll(selector)].filter((anchor) => {
      if (thread && (anchor.closest(COMMENT_THREAD_SELECTOR) !== root ||
          root.contains(anchor.closest("#replies, ytd-comment-replies-renderer, ytm-comment-replies-renderer")))) {
        return false;
      }
      if (anchor.closest("#cf-hard-block-overlay, #cf-toast, #description, .description, " +
          "#description-text, #description-inline-expander, #content-text, ytd-text-inline-expander")) {
        return false;
      }
      return Boolean(Shared.normalizeChannelRef(
        anchor.href || anchor.getAttribute("href"),
        location.href
      ));
    });

    // Prefer links in known uploader/owner containers. The broad fallback is
    // needed for new YouTube renderers, but can also include @mentions in a
    // description, which must not become aliases of the uploader.
    const ownerAnchors = normalizedAnchors(OWNER_CHANNEL_ANCHOR_SELECTOR);
    if (root.matches?.(SHORTS_RENDERER_SELECTOR) && root.querySelector("yt-reel-channel-bar-view-model")) {
      return ownerAnchors.filter((anchor) => anchor.closest("yt-reel-channel-bar-view-model"));
    }
    const anchors = ownerAnchors.length > 0
      ? ownerAnchors
      : normalizedAnchors(CHANNEL_ANCHOR_SELECTOR);
    if (location.pathname !== "/watch" || !root.matches(PAGE_OWNER_SELECTOR)) return anchors;
    const visible = anchors.filter((anchor) =>
      !anchor.closest("[hidden], [aria-hidden='true']") && !isHiddenWithin(root, anchor));
    // YouTube can mark the native avatar as decorative even when the adjacent
    // channel name is plain text and the avatar holds the only channel URL.
    if (visible.length || anchors.length !== 1 || anchors[0].id !== "avatar-link") return visible;
    const byline = root.querySelector("#channel-name, ytd-channel-name, #owner-name");
    if (!byline || byline.closest("[hidden], [aria-hidden='true']") || isHiddenWithin(root, byline)) return [];
    const name = Shared.normalizeCreatorName(linklessLockupCreatorLabel(byline));
    return name && name === Shared.normalizeCreatorName(displayNameFromAnchor(anchors[0])) ? anchors : [];
  }

  function displayNameFromAnchor(anchor, ref) {
    if (anchor?.id === "avatar-link") {
      const name = avatarChannelName(anchor.getAttribute("aria-label"));
      if (name) return name;
    }
    const candidates = [
      anchor?.textContent,
      anchor?.getAttribute?.("aria-label"),
      anchor?.getAttribute?.("title"),
      ref?.type === "handle" ? ref.value : ""
    ];
    for (const candidate of candidates) {
      const name = Shared.cleanCreatorDisplayName(candidate);
      if (name) {
        return name;
      }
    }
    return ref?.value || "creator";
  }

  function anchorPlacementScore(anchor) {
    if (!anchor) {
      return 0;
    }
    const hasLayout = anchor.getClientRects().length > 0;
    const hasText = Boolean(Shared.cleanCreatorDisplayName(anchor.textContent));
    return (hasLayout ? 10 : 0) + (hasText ? 2 : 0) +
      (anchor.getAttribute("aria-label") ? 1 : 0);
  }

  function ownerContextsFromElement(root) {
    const contexts = new Map();
    const collaborationNames = collaborationNamesFromElement(root);
    for (const anchor of channelAnchorsFromElement(root)) {
      const ref = Shared.normalizeChannelRef(
        anchor.href || anchor.getAttribute("href"),
        location.href
      );
      if (!ref) {
        continue;
      }

      let displayName = displayNameFromAnchor(anchor, ref);
      if (collaborationNames.length > 0) {
        const explicitName = [anchor.getAttribute("aria-label"), anchor.getAttribute("title")]
          .map((label) => Shared.cleanCreatorDisplayName(label))
          .find((name) => collaborationNames.some((candidate) =>
            Shared.normalizeCreatorName(candidate) === Shared.normalizeCreatorName(name)));
        if (explicitName) {
          displayName = explicitName;
        } else if (!Shared.cleanCreatorDisplayName(anchor.textContent)) {
          // Search keeps a hidden uploader-avatar link with a localized
          // "Go to channel" label. Match its complete name against the visible
          // byline without treating the translated instruction as a creator.
          const labels = [anchor.getAttribute("aria-label"), anchor.getAttribute("title")]
            .map((label) => Shared.normalizeCreatorName(label));
          displayName = [...collaborationNames].sort((left, right) => right.length - left.length)
            .find((name) => labels.some((label) => {
              const normalized = Shared.normalizeCreatorName(name);
              const index = label.indexOf(normalized);
              if (index === -1) {
                return false;
              }
              const before = label.slice(0, index);
              const after = label.slice(index + normalized.length);
              return (!before && /^\s/.test(after)) ||
                (/[\s:]$/.test(before) && !after) ||
                (/["„「]$/.test(before) && /^["“」]/.test(after));
            })) || displayName;
        } else if (collapsedCollaborationLead(displayName)) {
          displayName = splitCollaborationLabel(displayName)[0] || displayName;
        }
      }
      // A shared display name does not prove that two collaborators are the
      // same channel. Deduplicate repeated avatar/byline links by identity.
      const contextKey = ref.key;
      const existing = contexts.get(contextKey);
      if (existing) {
        existing.refs = Shared.uniqueRefs([...existing.refs, ref]);
        if (anchorPlacementScore(anchor) > anchorPlacementScore(existing.anchor)) {
          existing.anchor = anchor;
          existing.displayName = displayName;
        }
        continue;
      }
      contexts.set(contextKey, {
        refs: [ref],
        displayName,
        anchor
      });
    }

    if (contexts.size === 1 && !collaborationNames.length) {
      const [owner] = contexts.values();
      if (owner.anchor.id === "avatar-link" &&
          (owner.anchor.closest("[hidden], [aria-hidden='true']") || isHiddenWithin(root, owner.anchor))) {
        const byline = root.querySelector("#channel-name, ytd-channel-name, #owner-name, " + LINKLESS_LOCKUP_CREATOR_ROW_SELECTOR);
        if (byline && !isHiddenWithin(root, byline)) owner.anchor = byline;
      }
    }
    const linklessNames = linklessCollaborationNames(root, [...contexts.values()]);
    for (const name of linklessNames) {
      const ref = Shared.normalizeCreatorNameRef(name);
      if (ref) {
        contexts.set(ref.key, {
          refs: [ref],
          displayName: name,
          anchor: collaborationBylineElements(root)[0] || null
        });
      }
    }
    if (contexts.size === 0 && !isCollaboration(root)) {
      for (const name of linklessLockupCreatorNames(root)) {
        const ref = Shared.normalizeCreatorNameRef(name);
        if (ref) {
          contexts.set(ref.key, { refs: [ref], displayName: name, anchor: null });
        }
      }
    }
    return [...contexts.values()];
  }

  function refsFromElement(root, knownOwnerContexts) {
    if (!root || typeof root.querySelectorAll !== "function") {
      return [];
    }

    const refs = [];
    if (root.matches && root.matches("a[href]")) {
      const own = Shared.normalizeChannelRef(root.href || root.getAttribute("href"), location.href);
      if (own) {
        refs.push(own);
      }
    }

    const ownerContexts = knownOwnerContexts ?? ownerContextsFromElement(root);
    for (const context of ownerContexts) {
      refs.push(...context.refs);
      if (refs.length >= 8) {
        break;
      }
    }
    return Shared.uniqueRefs(refs);
  }

  function ownerNamesFromElement(root, knownOwnerContexts) {
    if (!root || typeof root.querySelectorAll !== "function") {
      return [];
    }

    const names = new Set();
    const ownerContexts = knownOwnerContexts ?? ownerContextsFromElement(root);
    for (const context of ownerContexts) {
      const normalized = Shared.normalizeCreatorName(context.displayName);
      if (normalized) {
        names.add(normalized);
      }
    }

    for (const name of linklessLockupCreatorNames(root)) {
      const normalized = Shared.normalizeCreatorName(name);
      if (normalized) {
        names.add(normalized);
      }
    }

    for (const name of collaborationNamesFromElement(root)) {
      const normalized = Shared.normalizeCreatorName(name);
      if (normalized) {
        names.add(normalized);
      }
    }
    return [...names];
  }

  function isCollaboration(root) {
    if (root?.querySelector?.("yt-avatar-stack-view-model")) {
      return true;
    }
    // Channel Videos omits the avatar stack. A collapsed participant count or
    // a byline extending the known channel title still identifies a collab.
    return [...(root?.querySelectorAll?.(
      `#attributed-channel-name, ${LINKLESS_LOCKUP_CREATOR_ROW_SELECTOR}`
    ) || [])].some((element) => {
      const label = Shared.cleanCreatorDisplayName(linklessLockupCreatorLabel(element));
      if (collapsedCollaborationLead(label)) {
        return true;
      }
      const normalized = Shared.normalizeCreatorName(label);
      return [...(state.channelPageIdentity?.names || [])].some((name) =>
        normalized.startsWith(`${name} `) &&
        collaborationConnector().test(normalized.slice(name.length).trimStart()));
    });
  }

  function collaborationBylineElements(root) {
    if (!isCollaboration(root)) {
      return [];
    }
    const elements = [...root.querySelectorAll(
      `#attributed-channel-name, ${LINKLESS_LOCKUP_CREATOR_ROW_SELECTOR}`
    )];
    // Ignore hidden legacy copies whenever YouTube exposes a visible byline.
    const visible = elements.filter((element) => !isHiddenWithin(root, element));
    return visible.length > 0 ? visible : elements;
  }

  function collaborationConnector() {
    const language = document.documentElement.lang.toLowerCase().split("-")[0];
    return COLLABORATION_CONNECTORS[language] || COLLABORATION_CONNECTORS.en;
  }

  function cleanCollaborationLabel(value) {
    return String(value || "").normalize("NFKC")
      .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "")
      .replace(/\s+/g, " ").trim();
  }

  function collapsedCollaborationLead(label) {
    const language = document.documentElement.lang.toLowerCase().split("-")[0];
    const match = label.match(/^(.*?)\s+(?:and|&)\s+\d+\s+more\s*$/i) ||
      COLLABORATION_COUNTS[language]?.exec(label);
    return match?.[1] || "";
  }

  function splitCollaborationLabel(value) {
    // Limit each creator after splitting, not the combined byline: three full
    // channel names can exceed the single-name length limit.
    const label = cleanCollaborationLabel(value)
      .replace(/^go to channel\s+/i, "");
    if (!label || /^collaboration channels$/i.test(label)) {
      return [];
    }
    // "and 2 more" is a count, not a creator. Only the named lead is known
    // when the rest of the participants are absent from the DOM.
    const collapsed = collapsedCollaborationLead(label);
    const normalized = Shared.normalizeCreatorName(label);
    const connector = collaborationConnector();
    // Localized connectors can also occur inside a channel name. Extract them
    // only at native creator-field or badge boundaries, never by guessing where
    // an unstructured translated byline separates the creators.
    if (connector !== COLLABORATION_CONNECTORS.en) {
      return collapsed ? [cleanLinklessLockupCreatorName(collapsed)] : [];
    }
    const channelTitle = [...(state.channelPageIdentity?.names || [])].find((name) =>
      normalized.startsWith(`${name} `) && connector.test(normalized.slice(name.length).trimStart()));
    const remainder = channelTitle
      ? label.slice(channelTitle.length).trimStart().replace(connector, "")
      : label;
    const parts = collapsed ? [collapsed] : [
      ...(channelTitle ? [label.slice(0, channelTitle.length)] : []),
      ...remainder.split(/\s+(?:and|&)\s+|,\s*/i)
    ];
    return parts
      .map((name) => cleanLinklessLockupCreatorName(name))
      .filter((name) => name && !/^\d+\s+more$/i.test(name) &&
        !/(?:\.{3}|\u2026)$/.test(name))
      .slice(0, 8);
  }

  function collaborationNamesFromElement(root) {
    let names = [];
    for (const byline of collaborationBylineElements(root)) {
      const chineseByline = /^zh(?:-|$)/i.test(document.documentElement.lang);
      const connector = collaborationConnector();
      if (root.querySelector("yt-avatar-stack-view-model") &&
          byline.matches(".ytContentMetadataViewModelMetadataRow[role='group']")) {
        const copy = byline.cloneNode(true);
        copy.querySelectorAll(".cf-block-button, .cf-shorts-action, .cf-menu-item")
          .forEach((control) => control.remove());
        const fields = [];
        for (const child of copy.children) {
          // Native Home rows append views/age or a live viewer count after the
          // creators. Those fields must never become part of a creator identity.
          if (child.matches(".ytContentMetadataViewModelLeadingIcon") ||
              (child.matches(".ytContentMetadataViewModelMetadataTextLastPart") &&
                !connector.test(cleanCollaborationLabel(child.textContent)))) {
            break;
          }
          if (child.matches(".ytContentMetadataViewModelMetadataText[role='text']")) {
            fields.push(child);
          }
        }
        // Each additional creator has a connector prefix. LastPart describes
        // position, not identity: it can be either a creator or live statistics.
        // Strip only the prefix, preserving conjunctions inside creator names.
        const labels = fields.map((field) => field.childElementCount === 0
          ? cleanCollaborationLabel(field.textContent) : "");
        const collapsed = collapsedCollaborationLead(labels.join(" "));
        let candidates = [];
        if (collapsed) {
          candidates = [cleanLinklessLockupCreatorName(collapsed)];
        } else if (labels.length === 2 && connector.test(labels[1])) {
          candidates = [labels[0], labels[1].replace(connector, "")]
            .map(cleanLinklessLockupCreatorName);
        } else if (!chineseByline && labels.length === 1) {
          candidates = splitCollaborationLabel(labels[0]);
        }
        if (candidates.every((name) => name && !/(?:\.{3}|\u2026)$/.test(name)) &&
            candidates.length > names.length) {
          names = candidates;
        }
        // Unknown grouped shapes must not become one invented owner. Linked
        // creators remain available through the existing stable-owner path.
        continue;
      }
      if (byline.matches("#attributed-channel-name")) {
        const copy = byline.cloneNode(true);
        copy.querySelectorAll(".cf-block-button, .cf-shorts-action, .cf-menu-item")
          .forEach((control) => control.remove());
        // Legacy search exposes each verified creator as a text run followed
        // by its badge. Preserve those boundaries instead of splitting words
        // such as "and" that can also occur inside a channel's actual name.
        const badges = copy.querySelectorAll(".ytAttributedStringImageElement[role='img']");
        badges.forEach((badge) => badge.replaceWith("\u0000"));
        const labels = copy.textContent.split("\u0000").map(cleanCollaborationLabel).filter(Boolean);
        if (labels.length === 2 && connector.test(labels[1])) {
          const collapsed = collapsedCollaborationLead(labels.join(" "));
          const candidates = (collapsed ? [collapsed] : [labels[0], labels[1].replace(connector, "")])
            .map(cleanLinklessLockupCreatorName);
          if (candidates.every((name) => name && !/(?:\.{3}|\u2026)$/.test(name))) {
            if (candidates.length > names.length) {
              names = candidates;
            }
            continue;
          }
        }
        if (badges.length > 0) {
          // A badge only after the final creator does not reveal where their
          // names separate. Keep linked identities instead of inventing owners.
          continue;
        }
      }
      const elements = [byline, ...byline.querySelectorAll("[title], [aria-label]")];
      for (const element of elements) {
        if (isChannelFenceNode(element)) {
          continue;
        }
        const copy = element.cloneNode(true);
        copy.querySelectorAll(".cf-block-button, .cf-shorts-action, .cf-menu-item")
          .forEach((control) => control.remove());
        for (const label of [
          element.getAttribute("title"), element.getAttribute("aria-label"), copy.textContent
        ]) {
          const candidates = splitCollaborationLabel(label);
          // Prefer a complete accessibility/tooltip label over "and N more".
          // A nested badge's single-word tooltip is not a creator byline.
          if (candidates.length > names.length &&
              (element === byline || candidates.length > 1)) {
            names = candidates;
          }
        }
      }
    }
    return [...new Set(names)];
  }

  function linklessCollaborationNames(root, ownerContexts) {
    const remaining = collaborationNamesFromElement(root).map((displayName) => ({
      displayName,
      normalizedName: Shared.normalizeCreatorName(displayName)
    }));
    if (remaining.length === 0) {
      return [];
    }

    const stableOwners = (Array.isArray(ownerContexts) ? ownerContexts : [])
      .filter((owner) => owner.refs?.some((ref) => ref.type !== "name"));
    const reconciledNames = new Set();
    for (const owner of stableOwners) {
      const normalizedOwnerName = Shared.normalizeCreatorName(owner.displayName);
      if (reconciledNames.has(normalizedOwnerName)) {
        continue;
      }
      const matchIndex = remaining.findIndex(
        (candidate) => candidate.normalizedName === normalizedOwnerName
      );
      if (!normalizedOwnerName || matchIndex === -1) {
        // If the linked owners cannot be reconciled with the explicit
        // collaboration label, guessing could block an unrelated same-named
        // channel. Stable identity wins, so fail open for name-only owners.
        return [];
      }
      remaining.splice(matchIndex, 1);
      reconciledNames.add(normalizedOwnerName);
    }
    return remaining.map((candidate) => candidate.displayName);
  }

  function isLockupRoot(root) {
    return Boolean(root?.matches?.(
      "yt-lockup-view-model, .yt-lockup-view-model, .yt-lockup-view-model--wrapper"
    ));
  }

  function isHiddenWithin(root, element) {
    for (let current = element; current && current !== root; current = current.parentElement) {
      const style = getComputedStyle(current);
      if (style.display === "none" || style.visibility === "hidden") {
        return true;
      }
    }
    return false;
  }

  function linklessLockupCreatorElements(root) {
    if (!isLockupRoot(root) || typeof root.querySelectorAll !== "function") {
      return [];
    }
    const placementScore = (element) => Math.max(
      elementVisibilityScore(element),
      elementVisibilityScore(element.closest(
        ".ytLockupMetadataViewModelAvatar, .ytContentMetadataViewModelMetadataRow"
      ))
    );
    const avatar = [...root.querySelectorAll(LINKLESS_LOCKUP_AVATAR_SELECTOR)]
      .filter((candidate) =>
        cleanLinklessLockupCreatorName(linklessLockupCreatorLabel(candidate)))
      .sort((left, right) => {
        const hiddenDifference = Number(isHiddenWithin(root, left)) -
          Number(isHiddenWithin(root, right));
        return hiddenDifference || placementScore(right) - placementScore(left);
      })[0];
    if (avatar) {
      // Modern lockups expose the creator through an accessibility-only avatar.
      // That signal is authoritative. Parsing the metadata row as well would turn
      // its view count and upload age into additional, bogus creators.
      return [avatar];
    }

    // Treat a metadata row atomically. YouTube splits one row into FirstPart,
    // LastPart, and role=text fragments; reading every fragment independently is
    // what previously produced three controls from "11 views · 16 hours ago".
    const rows = [...root.querySelectorAll(LINKLESS_LOCKUP_CREATOR_ROW_SELECTOR)]
      .filter((row) => !isHiddenWithin(root, row) &&
        // A creator occupies one text field. Count/age groups are separate
        // fields even when their localized labels contain no English words.
        !row.querySelector(".ytContentMetadataViewModelLeadingIcon") &&
        !(row.matches("[role='group']") &&
          row.querySelectorAll(".ytContentMetadataViewModelMetadataText").length > 1) &&
        cleanLinklessLockupCreatorName(linklessLockupCreatorLabel(row)))
      .sort((left, right) => placementScore(right) - placementScore(left));
    return rows.slice(0, 1);
  }

  function cleanLinklessLockupCreatorName(value) {
    const name = Shared.cleanCreatorDisplayName(value)
      .replace(/\s+[·•]\s*(?:course|playlist|podcast)\s*$/i, "")
      .trim();
    if (!name || /^(?:course|playlist|podcast|view full course|\d+\s+lessons?)$/i.test(name)) {
      return "";
    }
    const metadataOnly = [
      /(?:^|\s)(?:no|\d[\d,.]*\s*[KMBT]?)\s+views?\b/i,
      // Compact channel cards omit "views" and abbreviate ages: "8 16h ago".
      /\b\d+\s*(?:seconds?|minutes?|hours?|days?|weeks?|months?|years?|secs?|mins?|hrs?|[smhdwy]|mo)\s+ago\b/i,
      /^(?:streamed|premiered|scheduled)\b/i,
      /(?:^|\s)\d[\d,.]*\s*[KMBT]?\s+subscribers?\b/i,
      /^(?:new|live|members only|4k|8k|cc)$/i,
      /^(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2},?\s+\d{4}$/i
    ].some((pattern) => pattern.test(name));
    if (metadataOnly) {
      return "";
    }
    return name;
  }

  function avatarChannelName(value) {
    const label = cleanCollaborationLabel(value);
    for (const pattern of CHANNEL_LABELS) {
      const match = pattern.exec(label);
      if (match) return match[1];
    }
    return "";
  }

  function linklessLockupCreatorLabel(element) {
    const accessibilityLabel = element.getAttribute("aria-label") || element.getAttribute("title");
    if (element.matches(LINKLESS_LOCKUP_AVATAR_SELECTOR)) {
      return avatarChannelName(accessibilityLabel);
    }
    if (accessibilityLabel) {
      return accessibilityLabel;
    }
    const copy = element.cloneNode(true);
    copy.querySelectorAll?.(".cf-block-button, .cf-shorts-action, .cf-menu-item")
      .forEach((control) => control.remove());
    return copy.textContent || "";
  }

  function linklessLockupCreatorNames(root) {
    if (isCollaboration(root)) {
      return collaborationNamesFromElement(root);
    }
    const names = [];
    const seen = new Set();
    for (const element of linklessLockupCreatorElements(root)) {
      const name = cleanLinklessLockupCreatorName(linklessLockupCreatorLabel(element));
      const normalized = Shared.normalizeCreatorName(name);
      if (normalized && !seen.has(normalized)) {
        seen.add(normalized);
        names.push(name);
      }
    }
    return names;
  }

  function refsWithNameFallback(refs, displayName) {
    const stableRefs = Shared.uniqueRefs(refs);
    if (stableRefs.length > 0) {
      return stableRefs;
    }
    return Shared.uniqueRefs([Shared.normalizeCreatorNameRef(displayName)]);
  }

  function metadataRefs() {
    const refs = [];
    const channelId = document.querySelector("meta[itemprop='channelId'][content]")?.content;
    if (channelId) {
      if (location.pathname === "/watch") {
        const videoId = document.querySelector("meta[itemprop='videoId'][content]")?.content;
        if (videoId && videoId !== new URLSearchParams(location.search).get("v")) return [];
      }
      const ref = Shared.normalizeChannelRef(`/channel/${channelId}`, location.href);
      if (ref) {
        refs.push(ref);
      }
    }
    return refs;
  }

  function elementVisibilityScore(element) {
    if (!element || typeof element.getBoundingClientRect !== "function") {
      return 0;
    }
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") {
      return -1;
    }

    const rect = element.getBoundingClientRect();
    const hasArea = rect.width > 0 && rect.height > 0;
    const inViewport = hasArea && rect.bottom > 0 && rect.right > 0 &&
      rect.top < innerHeight && rect.left < innerWidth;
    return (hasArea ? 10 : 0) + (inViewport ? 20 : 0) +
      (element.hasAttribute("is-active") ? 8 : 0);
  }

  function shortsVideoIdFromPath(pathname) {
    const match = String(pathname || "").match(/^\/shorts\/([^/?#]+)/);
    return match ? match[1] : "";
  }

  function shortsVideoIdFromUrl(value) {
    if (!value) {
      return "";
    }
    try {
      return shortsVideoIdFromPath(new URL(value, location.href).pathname);
    } catch {
      return "";
    }
  }

  function shortsRouteIdentityFromUrl(value) {
    if (!value) {
      return "";
    }
    try {
      const pathname = new URL(value, location.href).pathname;
      const videoId = shortsVideoIdFromPath(pathname);
      if (videoId) {
        return `short:${videoId}`;
      }
      return pathname === "/shorts" || pathname === "/shorts/"
        ? "shorts:index"
        : "";
    } catch {
      return "";
    }
  }

  function currentShortsRouteIdentity() {
    return shortsRouteIdentityFromUrl(location.href);
  }

  function shortsRendererVideoId(renderer) {
    for (const anchor of renderer?.querySelectorAll?.("a[href]") || []) {
      const videoId = shortsVideoIdFromUrl(anchor.href || anchor.getAttribute("href"));
      if (videoId) {
        return videoId;
      }
    }
    return "";
  }

  function shortsRendererMatchesRoute(renderer = currentShortsRenderer()) {
    if (!renderer) {
      return false;
    }
    const routeVideoId = shortsVideoIdFromPath(location.pathname);
    const videoId = shortsRendererVideoId(renderer);
    // A missing permalink is normal in some layouts. The caller also requires
    // evidence of an owner change or rerender. A conflicting link still wins.
    return !routeVideoId || !videoId || videoId === routeVideoId;
  }

  function shortsScroller() {
    return document.querySelector("ytd-shorts ytd-shorts-carousel") ||
      document.querySelector("ytd-shorts #shorts-container");
  }

  function currentShortsRenderer() {
    if (!isShortsRoute()) {
      return null;
    }

    const scroller = shortsScroller();
    const scrollerRect = scroller?.getBoundingClientRect();
    const viewportCenter = scrollerRect && scrollerRect.height > 0
      ? scrollerRect.top + (scrollerRect.height / 2)
      : innerHeight / 2;
    const renderers = [...document.querySelectorAll(
      `ytd-shorts ${SHORTS_RENDERER_SELECTOR}`
    )].filter((renderer) => {
      const style = getComputedStyle(renderer);
      return style.display !== "none" && style.visibility !== "hidden";
    });
    const viewportTop = scrollerRect?.top ?? 0;
    const viewportBottom = scrollerRect?.bottom ?? innerHeight;
    const visibleRenderers = renderers.filter((renderer) => {
      const rect = renderer.getBoundingClientRect();
      return rect.width > 0 && Math.min(rect.bottom, viewportBottom) >
        Math.max(rect.top, viewportTop);
    });
    const candidates = visibleRenderers.length > 0 ? visibleRenderers : renderers;
    const routeVideoId = shortsVideoIdFromPath(location.pathname);
    let best = null;
    let bestScore = -Infinity;

    for (const renderer of candidates) {
      const rect = renderer.getBoundingClientRect();
      const visibleHeight = Math.max(
        0,
        Math.min(rect.bottom, viewportBottom) - Math.max(rect.top, viewportTop)
      );
      const centerDistance = Math.abs(((rect.top + rect.bottom) / 2) - viewportCenter);
      const routeMatches = routeVideoId && shortsRendererVideoId(renderer) === routeVideoId;
      const score = (routeMatches ? 1_000_000_000 : 0) +
        (visibleHeight * 100) - centerDistance +
        (renderer.hasAttribute("is-active") ? 10 : 0);
      if (score > bestScore) {
        best = renderer;
        bestScore = score;
      }
    }

    return best;
  }

  function currentShortsDomOwnerKeys(renderer = currentShortsRenderer()) {
    if (!renderer) {
      return [];
    }
    return refsFromElement(renderer)
      .map((ref) => ref.key)
      .sort();
  }

  function shortsOwnerMutationVersion(renderer) {
    return renderer ? (state.shortsOwnerMutationVersions.get(renderer) || 0) : 0;
  }

  function sameStringKeys(left, right) {
    return left.length === right.length && left.every((key, index) => key === right[index]);
  }

  function rememberCurrentShortsOwner() {
    if (!isShortsRoute()) {
      state.shortsStableOwnerKeys = [];
      state.shortsStableRenderer = null;
      return;
    }
    const renderer = currentShortsRenderer();
    const keys = currentShortsDomOwnerKeys(renderer);
    if (keys.length > 0) {
      state.shortsStableOwnerKeys = keys;
      state.shortsStableRenderer = renderer;
    }
  }

  function pageOwnerRoot() {
    if (isShortsRoute()) {
      return currentShortsRenderer() || document.querySelector(
        `${SHORTS_RENDERER_SELECTOR}[is-active], yt-reel-channel-bar-view-model`
      );
    }

    // Scrolling past the uploader must never promote a recommendation to owner.
    for (const selector of WATCH_OWNER_SELECTORS) {
      const owner = [...document.querySelectorAll(selector)].find((candidate) =>
        !candidate.closest(`${CONTENT_SELECTOR}, ${COMMENT_SELECTOR}, ${CHANNEL_PAGE_HEADER_SELECTOR}, [hidden], [aria-hidden='true']`) &&
        candidate.getClientRects().length && getComputedStyle(candidate).visibility !== "hidden" &&
        refsFromElement(candidate).length);
      if (owner) return owner;
    }
    return null;
  }

  function channelPageHeaderForRoute(routeRef) {
    const headers = [...document.querySelectorAll(CHANNEL_PAGE_HEADER_SELECTOR)]
      .filter((header) => !header.closest("[hidden], [aria-hidden='true']") &&
        header.getClientRects().length && getComputedStyle(header).visibility !== "hidden" &&
        !belongsToPreviousChannel(routeRef, "handle:" + channelHeaderHandle(header)))
      .sort((left, right) => elementVisibilityScore(right) - elementVisibilityScore(left));
    if (routeRef.type === "handle") {
      // A previous channel's header can still be visible during navigation.
      return headers.find((header) => channelHeaderHandle(header) === routeRef.value) ||
        headers.find((header) => channelHeaderHandle(header) === "") || null;
    }
    return headers.find((header) => channelPageAnchorForRoute(header, routeRef)) ||
      headers[0] ||
      null;
  }

  function channelPageAnchorForRoute(root, routeRef) {
    if (!root || !routeRef) {
      return null;
    }
    return [...root.querySelectorAll("a[href]")]
      .filter((anchor) => {
        const ref = Shared.normalizeChannelRef(
          anchor.href || anchor.getAttribute("href"),
          location.href
        );
        return ref?.key === routeRef.key && !isHiddenWithin(root, anchor) &&
          !anchor.closest("[hidden], [aria-hidden='true'], #description, .description, " +
            "yt-description-preview-view-model, .ytPageHeaderViewModelDescription, yt-attribution-view-model");
      })
      .sort((left, right) => anchorPlacementScore(right) - anchorPlacementScore(left))[0] ||
      null;
  }

  function channelPageTitleElement(root) {
    if (!root) {
      return null;
    }
    const selectors = [
      "h1.dynamicTextViewModelH1",
      ".ytPageHeaderViewModelTitle",
      "h1",
      "#channel-name",
      "[class*='page-header-title']"
    ];
    for (const selector of selectors) {
      const candidates = [...root.querySelectorAll(selector)]
        .filter((element) => !isHiddenWithin(root, element))
        .sort((left, right) => elementVisibilityScore(right) - elementVisibilityScore(left));
      const title = candidates.find((element) =>
        Shared.cleanCreatorDisplayName(element.textContent));
      if (title) {
        return title;
      }
    }
    return null;
  }

  function channelPageDisplayName(routeRef, header, verified) {
    const title = channelPageTitleElement(header);
    if (title) {
      return Shared.cleanCreatorDisplayName(title.textContent);
    }
    if (verified) {
      const metadataTitle = [
        document.querySelector("meta[property='og:title'][content]")?.getAttribute("content"),
        document.querySelector("meta[name='twitter:title'][content]")?.getAttribute("content"),
        document.querySelector("meta[itemprop='name'][content]")?.getAttribute("content")
      ].map((value) => Shared.cleanCreatorDisplayName(value)).find(Boolean);
      if (metadataTitle) {
        return metadataTitle;
      }
    }
    return routeRef?.value || "creator";
  }

  // YouTube updates the URL, header and metadata separately. Ignore the
  // previous channel's identifiers unless we are on another tab of that channel.
  function belongsToPreviousChannel(routeRef, key) {
    const previous = state.previousChannelKeys;
    return !previous.has(routeRef.key) && previous.has(key);
  }

  function channelPageContext(routeRef) {
    const header = channelPageHeaderForRoute(routeRef);
    const handle = channelHeaderHandle(header);
    const visible = handle && Shared.normalizeChannelRef("/" + handle);
    const urls = Shared.uniqueRefs([...document.querySelectorAll(CHANNEL_URL_SELECTOR)]
      .map((node) => Shared.normalizeChannelRef(node.href || node.content)));
    const ids = [...document.querySelectorAll(CHANNEL_ID_SELECTOR)]
      .map((node) => node.content).filter((id) => /^UC[\w-]+$/.test(id))
      .map((id) => Shared.normalizeChannelRef("/channel/" + id));
    // Canonical, Open Graph and the visible header can change at different
    // times. Conflicting IDs or handles must never be saved as aliases.
    const candidates = Shared.uniqueRefs([routeRef, visible, ...urls, ...ids]);
    const consistent = new Set(candidates.map((ref) => ref.type)).size === candidates.length;
    const linked = urls.some((ref) => ref.key === routeRef.key);
    // The canonical URL may only expose an ID, even on an /@handle page.
    const confirmedId = urls.some((ref) => ref.type === "channel" && ids.some((id) => id?.key === ref.key));
    const verified = consistent && visible && (linked || confirmedId) &&
      !candidates.some((ref) => belongsToPreviousChannel(routeRef, ref.key));
    const refs = verified ? candidates.filter((ref) =>
      ref.key === routeRef.key || ref.type === "channel" || ref.type === "handle") : [routeRef];
    const stale = handle === null || (visible && urls.some((ref) => ref.type === "handle" && ref.key !== visible.key));
    const displayName = channelPageDisplayName(routeRef, stale ? null : header, linked && consistent);
    // Keep handle actions stable when only the document's metadata changes.
    // An ID or legacy URL can also save a verified visible handle.
    const actionRefs = routeRef.type === "handle" || !verified ? [routeRef] : [routeRef, visible];
    const owner = { refs: actionRefs, displayName };
    // Never attach an ID or legacy URL action to a conflicting visible handle.
    return { refs, displayName, owners: [owner], header: stale && routeRef.type !== "handle" ? null : header };
  }

  function currentPageContext() {
    if (state.navigationInProgress || (isShortsRoute() && (state.shortsRouteSettleUntil ||
        currentShortsRouteIdentity() !== shortsRouteIdentityFromUrl(state.currentUrl)))) {
      return { refs: [], displayName: "", owners: [] };
    }
    const channelRouteRef = currentChannelRef();
    if (!channelRouteRef && !isWatchLikeRoute()) {
      return { refs: [], displayName: "", owners: [] };
    }
    if (channelRouteRef) {
      // A direct channel URL is the authoritative identity. Modern YouTube
      // headers can contain unrelated, hidden channel links (for example its
      // "Community" product link), so never merge every header anchor here.
      return channelPageContext(channelRouteRef);
    }

    const owner = pageOwnerRoot();
    let owners = owner ? ownerContextsFromElement(owner) : [];
    let ownerRefs = owner ? refsFromElement(owner, owners) : [];
    const shortsRouteIdentity = currentShortsRouteIdentity();
    if (isShortsRoute() &&
      state.shortsUnresolvedRouteIdentity === shortsRouteIdentity) {
      const ownerKeys = ownerRefs.map((ref) => ref.key).sort();
      const ownerChanged = ownerKeys.length > 0 && (
        state.shortsUnresolvedOwnerKeys.length === 0 ||
        !sameStringKeys(ownerKeys, state.shortsUnresolvedOwnerKeys)
      );
      const rendererChanged = Boolean(owner && state.shortsStableRenderer &&
        owner !== state.shortsStableRenderer);
      const ownerRerendered = owner === state.shortsRouteRenderer &&
        shortsOwnerMutationVersion(owner) > state.shortsRouteOwnerMutationVersion;
      if (shortsRendererMatchesRoute(owner) &&
        (ownerChanged || rendererChanged || ownerRerendered)) {
        state.shortsUnresolvedRouteIdentity = "";
        state.shortsUnresolvedOwnerKeys = [];
      } else {
        owners = [];
        ownerRefs = [];
      }
    }
    const refs = [];
    if (isShortsRoute()) {
      // Shorts reuses renderers while navigating. Once a current renderer exists,
      // its owner is authoritative; page metadata can still belong to the prior Short.
      if (ownerRefs.length > 0) {
        refs.push(...ownerRefs);
      } else if (!owner &&
        state.shortsUnresolvedRouteIdentity !== shortsRouteIdentity) {
        refs.push(...metadataRefs());
      }
    } else {
      // Prefer an explicit channel ID. A watch page can retain the previous
      // video's metadata while replacing the visible owner.
      refs.push(...ownerRefs);
      if (!ownerRefs.some((ref) => ref.type === "channel")) refs.push(...metadataRefs());
    }

    const cleanRefs = Shared.uniqueRefs(refs);
    const nameSelectors = [
      "ytd-watch-metadata #owner #channel-name a",
      "#owner-name a",
      "yt-page-header-renderer h1",
      "ytd-c4-tabbed-header-renderer #channel-name",
      `${SHORTS_RENDERER_SELECTOR}[is-active] #channel-name`,
      `${SHORTS_RENDERER_SELECTOR}[is-active] a[href^='/@']`
    ];
    let displayName = owners[0]?.displayName || "";
    if (!isShortsRoute()) {
      for (const selector of nameSelectors) {
        if (displayName) {
          break;
        }
        displayName = Shared.cleanDisplayName(document.querySelector(selector)?.textContent);
        if (displayName) {
          break;
        }
      }
    }

    return {
      refs: cleanRefs,
      displayName: displayName || (cleanRefs[0]?.value ?? ""),
      owners: owners.map((context) => ({
        refs: context.refs,
        displayName: context.displayName
      }))
    };
  }

  function matchingEntry(refs, ownerNames) {
    return Shared.findMatchingEntryInLookup(state.blockedLookup, refs, ownerNames);
  }

  function repairCanonicalChannelEntryLabel(entry, context) {
    // Fill a missing legacy alias once. A stale or unhydrated header must
    // never erase saved names or cause competing tabs to rewrite the list.
    if (entry.nameAliases.length || !context.displayName ||
        Shared.normalizeCreatorName(context.displayName) === Shared.normalizeCreatorName(entry.displayName)) return;
    const route = context.refs[0];
    if (route.type !== "handle" ||
        channelHeaderHandle(channelPageHeaderForRoute(route)) !== route.value) return;
    Shared.updateBlockList({ action: "label", key: entry.key, title: context.displayName })
      .catch(() => undefined);
  }

  // Watch text-node and CSS visibility changes only within channel headers.
  const headerObserver = new MutationObserver((changes) => {
    if (changes.some((change) => !isChannelFenceNode(change.target))) {
      state.mutationRouteDirty = true;
      scheduleMutationFlush();
    }
  });

  function refreshChannelPageIdentity() {
    if (state.navigationInProgress) return;
    headerObserver.disconnect();
    if (Shared.normalizeChannelRef(location.href) || vanityChannelName()) {
      for (const header of document.querySelectorAll(CHANNEL_PAGE_HEADER_SELECTOR)) {
        headerObserver.observe(header, {
          characterData: true, attributeFilter: ["class", "style", "role"], subtree: true
        });
      }
    }
    const routeRef = currentChannelRef();
    if (!routeRef) {
      state.channelPageIdentity = null;
      return;
    }

    const context = channelPageContext(routeRef);
    const name = Shared.normalizeCreatorName(context.displayName);

    state.channelPageIdentity = {
      stableKeys: new Set(context.refs
        .filter((ref) => ref.type !== "name")
        .map((ref) => ref.key)),
      names: new Set(name ? [name] : [])
    };
  }

  function ownerBelongsToCurrentChannel(ownerContext) {
    const pageIdentity = state.channelPageIdentity;
    if (!pageIdentity || !ownerContext) {
      return false;
    }
    const refs = Shared.uniqueRefs(ownerContext.refs);
    const stableRefs = refs.filter((ref) => ref.type !== "name");
    if (stableRefs.length > 0) {
      return stableRefs.every((ref) => pageIdentity.stableKeys.has(ref.key));
    }
    const ownerName = Shared.normalizeCreatorName(ownerContext.displayName);
    return Boolean(ownerName && pageIdentity.names.has(ownerName));
  }

  function bestAnchor(root) {
    if (!root) {
      return null;
    }
    return channelAnchorsFromElement(root)[0] || null;
  }

  function buttonHost(root, pageButton) {
    if (pageButton && currentChannelRef()) {
      const title = channelPageTitleElement(root);
      return title?.parentElement || title || root;
    }
    const anchor = bestAnchor(root);
    if (anchor) {
      return anchor.closest("ytd-channel-name, #channel-name, #owner-name, #author-text") || anchor.parentElement;
    }
    const linklessCreator = linklessLockupCreatorElements(root).find((element) => {
      return Boolean(Shared.cleanCreatorDisplayName(
        element.textContent || element.getAttribute("aria-label")
      ));
    });
    if (linklessCreator) {
      const identityHost = linklessCreator.closest(
        ".ytContentMetadataViewModelMetadataRow, .ytLockupMetadataViewModelAvatar"
      ) || linklessCreator.parentElement;
      if (identityHost && !isHiddenWithin(root, identityHost)) {
        return identityHost;
      }

      // Accessibility-only creator avatars can live in a hidden legacy copy.
      // Keep their identity, but place the control in the visible metadata row.
      const visibleRow = [...root.querySelectorAll(LINKLESS_LOCKUP_CREATOR_ROW_SELECTOR)]
        .filter((row) => !isHiddenWithin(root, row))
        .sort((left, right) => elementVisibilityScore(right) - elementVisibilityScore(left))[0];
      if (visibleRow) {
        return visibleRow;
      }
      return null;
    }
    if (!pageButton) {
      return null;
    }
    return root.querySelector("#channel-name, h1, [class*='page-header-title']") || root;
  }

  function displayNameFromRoot(root, refs) {
    const channelAnchors = channelAnchorsFromElement(root);
    const sources = [
      (anchor) => anchor.textContent,
      (anchor) => anchor.getAttribute("aria-label"),
      (anchor) => anchor.getAttribute("title")
    ];

    for (const source of sources) {
      for (const anchor of channelAnchors) {
        const name = Shared.cleanCreatorDisplayName(source(anchor));
        if (name) {
          return name;
        }
      }
    }

    const linklessName = linklessLockupCreatorNames(root)[0];
    if (linklessName) {
      return linklessName;
    }

    return refs.find((ref) => ref.type === "handle")?.value ||
      refs[0]?.value ||
      "creator";
  }

  function isCreatorMenuTrigger(control) {
    if (!control) {
      return false;
    }
    const label = [
      control.getAttribute("aria-label"),
      control.getAttribute("title"),
      control.querySelector("button")?.getAttribute("aria-label")
    ].filter(Boolean).join(" ");
    const isShortsControl = Boolean(control.closest(
      `${SHORTS_RENDERER_SELECTOR}, yt-reel-player-overlay-view-model, reel-action-bar-view-model`
    ));
    return Boolean(control.closest(
      "ytd-menu-renderer, yt-menu-renderer, .ytLockupMetadataViewModelMenuButton, " +
      ".yt-lockup-metadata-view-model__menu-button, .ytLockupViewModelMenuButton, " +
      ".shortsLockupViewModelHostOutsideMetadataMenu"
    )) ||
      /action menu|more actions/i.test(label) ||
      (isShortsControl && /^more$/i.test(label.trim()));
  }

  function isYouTubeOffer(root) {
    if (!root || (!isLockupRoot(root) && !root.matches("ytd-rich-item-renderer, ytd-compact-video-renderer"))) {
      return false;
    }
    // A video about Premium, or one with a creator link, is still a video.
    if (root.querySelector("a[href*='/watch?'], a[href*='/shorts/'], a[href*='/@'], " +
        "a[href*='/channel/'], a[href*='/c/'], a[href*='/user/']")) return false;
    if (root.querySelector(OFFER_RENDERER)) return true;
    const links = root.querySelectorAll("a[href*='/premium'], a[href*='/primetime']");
    for (const link of links) {
      if (link.origin === location.origin && /^\/(?:premium|primetime)(?:\/|$)/.test(link.pathname)) return true;
    }

    // Some Watch Next offers have a button instead of a destination link.
    const byline = root.querySelector(".ytContentMetadataViewModelMetadataTextFirstPart, " +
      ".ytContentMetadataViewModelMetadataRow:first-child [role='text'], #channel-name");
    return byline?.textContent.trim() === "YouTube featured" &&
      Boolean(root.querySelector("button-view-model:not(.ytLockupMetadataViewModelMenuButton *, " +
        ".ytLockupViewModelMenuButton *, .yt-lockup-metadata-view-model__menu-button *, ytd-menu-renderer *)")) &&
      /^Try YouTube Premium\b/i.test(root.querySelector(".ytLockupMetadataViewModelTitle, #video-title, h3")?.textContent.trim() || "");
  }

  function isPromotedContentRoot(root, offer = isYouTubeOffer(root)) {
    if (!root) {
      return false;
    }
    return Boolean(
      offer || root.closest?.(OFFER_RENDERER) ||
      root.closest?.(PROMOTED_CONTENT_SELECTOR) ||
      root.querySelector?.(PROMOTED_CONTENT_SELECTOR)
    );
  }

  function compactShortPath(root) {
    return Shared.normalizeShortPath(root?.querySelector("a[href^='/shorts/']")?.href);
  }

  function compactShortLayoutItem(root) {
    return root?.closest?.(".ytGridShelfViewModelGridShelfItem") || root;
  }

  function reflowCompactShortShelf(root) {
    const shelf = root?.closest?.("grid-shelf-view-model");
    if (!shelf) {
      return;
    }
    const rows = [...shelf.querySelectorAll(".ytGridShelfViewModelGridShelfRow")];
    const items = rows.flatMap((row) => [...row.children].filter((child) =>
      child.classList.contains("ytGridShelfViewModelGridShelfItem")));
    if (rows.length === 0 || items.length === 0) {
      return;
    }

    if (!Number.isInteger(shelf.__channelFenceRowCapacity)) {
      shelf.__channelFenceRowCapacity = Math.max(...rows.map((row) => row.children.length), 1);
      shelf.__channelFenceNextOrder = 0;
    }
    for (const item of items) {
      if (!Number.isInteger(item.__channelFenceGridOrder)) {
        item.__channelFenceGridOrder = shelf.__channelFenceNextOrder;
        shelf.__channelFenceNextOrder += 1;
      }
    }

    const byOriginalOrder = (left, right) =>
      left.__channelFenceGridOrder - right.__channelFenceGridOrder;
    const visible = items.filter((item) =>
      !item.classList.contains("cf-hidden-by-channelfence")).sort(byOriginalOrder);
    const hidden = items.filter((item) =>
      item.classList.contains("cf-hidden-by-channelfence")).sort(byOriginalOrder);
    const ordered = [...visible, ...hidden];
    const capacity = shelf.__channelFenceRowCapacity;

    rows.forEach((row) => {
      row.classList.toggle("cf-compact-short-row-reflow", hidden.length > 0);
    });

    rows.forEach((row, rowIndex) => {
      const start = rowIndex * capacity;
      const end = rowIndex === rows.length - 1 ? ordered.length : start + capacity;
      const desired = ordered.slice(start, end);
      const current = [...row.children].filter((child) =>
        child.classList.contains("ytGridShelfViewModelGridShelfItem"));
      if (current.length === desired.length &&
        current.every((item, index) => item === desired[index])) {
        return;
      }
      desired.forEach((item) => row.append(item));
    });
  }

  function setCompactShortPending(root, pending) {
    compactShortLayoutItem(root)?.classList.toggle("cf-compact-short-pending", pending);
  }

  function setCompactShortHidden(root, hidden) {
    const target = compactShortLayoutItem(root);
    if (!target) {
      return;
    }
    root.classList.remove("cf-hidden-by-channelfence");
    target.classList.toggle("cf-hidden-by-channelfence", hidden);
    target.classList.remove("cf-compact-short-pending");
    reflowCompactShortShelf(target);
  }

  async function resolveCompactShortContext(path) {
    const cached = state.compactShortContexts.get(path);
    if (cached) {
      return cached;
    }
    const failedAt = state.compactShortFailures.get(path);
    if (failedAt && Date.now() - failedAt < 300000) {
      return null;
    }
    const activeLookup = state.compactShortLookups.get(path);
    if (activeLookup) {
      return activeLookup;
    }

    const lookup = (async () => {
      try {
        const endpoint = new URL("/oembed", location.origin);
        endpoint.searchParams.set("url", new URL(path, location.origin).href);
        endpoint.searchParams.set("format", "json");
        const response = await fetch(endpoint, {
          cache: "force-cache",
          credentials: "omit",
          referrerPolicy: "no-referrer"
        });
        if (!response.ok) {
          throw new Error(`YouTube metadata request failed with ${response.status}`);
        }
        const metadata = await response.json();
        const displayName = Shared.cleanCreatorDisplayName(metadata?.author_name);
        const channelRef = Shared.normalizeChannelRef(metadata?.author_url);
        const refs = refsWithNameFallback(channelRef ? [channelRef] : [], displayName);
        if (!displayName || refs.length === 0) {
          throw new Error("YouTube metadata did not include a creator");
        }
        const context = { refs, displayName };
        state.compactShortContexts.set(path, context);
        state.compactShortFailures.delete(path);
        return context;
      } catch {
        state.compactShortFailures.set(path, Date.now());
        return null;
      } finally {
        state.compactShortLookups.delete(path);
      }
    })();
    state.compactShortLookups.set(path, lookup);
    return lookup;
  }

  function inspectCompactShortCreator(root) {
    const path = compactShortPath(root);
    if (!path || state.blocked.length === 0 || state.compactShortContexts.has(path)) {
      return;
    }
    const failedAt = state.compactShortFailures.get(path);
    if (failedAt && Date.now() - failedAt < 300000) {
      setCompactShortPending(root, false);
      return;
    }
    if (root.querySelector(COMPACT_SHORTS_SELECTOR)) {
      return;
    }
    setCompactShortPending(root, true);
    resolveCompactShortContext(path).finally(() => {
      setCompactShortPending(root, false);
      scheduleMutationElement(root);
    });
  }

  async function blockCompactShortCreator(root) {
    if (!state.enabled) return;
    const path = compactShortPath(root);
    if (!path) {
      showToast(I18n.get("contentUnidentifiedShort"));
      return;
    }
    const buttons = buttonsOwnedByRoot(root);
    buttons.forEach((button) => {
      button.disabled = true;
      button.setAttribute("aria-busy", "true");
    });

    try {
      state.compactShortFailures.delete(path);
      let owners = ownerContextsFromElement(root);
      let fallback;
      if (!owners.length) {
        fallback = await resolveCompactShortContext(path);
        if (!state.enabled || !root.isConnected || compactShortPath(root) !== path) return;
        owners = ownerContextsFromElement(root);
      }
      if (owners.length > 1) return;
      const context = owners[0] || fallback;
      if (!context) {
        throw new Error("YouTube metadata did not include a creator");
      }

      if (!await blockCreator(context.refs, context.displayName, path)) {
        state.compactShortContexts.delete(path);
      }
    } catch {
      showToast(I18n.get("contentOpenShortFirst"));
    } finally {
      buttons.forEach((button) => {
        if (button.isConnected) {
          button.disabled = false;
          button.removeAttribute("aria-busy");
        }
      });
    }
  }

  function rememberMenuContext(event) {
    if (!state.settingsReady || !state.enabled || !(event.target instanceof Element)) {
      return;
    }
    const control = event.target.closest(
      "button, yt-icon-button, tp-yt-paper-icon-button, button-view-model, [role='button']"
    );
    if (!isCreatorMenuTrigger(control)) {
      return;
    }

    let root = event.target.closest(CONTENT_SELECTOR);
    dismissals.remember(root);
    if (isPromotedContentRoot(root)) {
      state.pendingMenuContext = null;
      scheduleMenuScan();
      return;
    }
    let owners = root ? ownerContextsFromElement(root) : [];
    let refs = root ? refsFromElement(root, owners) : [];
    let displayName = owners[0]?.displayName || "";
    const watchMenu = !root && control.closest("ytd-watch-metadata, ytd-video-primary-info-renderer");

    if (watchMenu) {
      const pageContext = currentPageContext();
      root = pageOwnerRoot() || watchMenu;
      refs = pageContext.refs;
      displayName = pageContext.displayName;
      owners = pageContext.owners;
    }

    const shortPath = root?.matches?.(COMPACT_SHORTS_SELECTOR) ? compactShortPath(root) : "";
    if (shortPath && refs.length === 0) {
      state.pendingMenuContext = {
        root,
        trigger: control,
        refs: [],
        deferredShort: shortPath,
        expiresAt: Date.now() + 5000
      };
      scheduleMenuScan();
      return;
    }

    if (refs.length === 0) {
      state.pendingMenuContext = null;
      scheduleMenuScan();
      return;
    }
    state.pendingMenuContext = {
      root,
      trigger: control,
      refs,
      watchMenu: Boolean(watchMenu),
      shortPath,
      displayName,
      owners: owners.length > 0
        ? owners.map((context) => ({ refs: context.refs, displayName: context.displayName }))
        : [{ refs, displayName }],
      expiresAt: Date.now() + 5000
    };
    scheduleMenuScan();
  }

  function closeCreatorMenu() {
    document.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Escape",
      code: "Escape",
      bubbles: true,
      composed: true
    }));
  }

  function nativeMenuTextColor(host) {
    const nativeItem = [...host.querySelectorAll(
      "ytd-menu-service-item-renderer, yt-list-item-view-model, tp-yt-paper-item, [role='menuitem']"
    )].find((item) => !item.classList.contains("cf-menu-item"));
    if (!nativeItem) {
      return "";
    }

    const label = nativeItem.querySelector(
      "yt-formatted-string, .yt-core-attributed-string, #label, [class*='label'], [class*='text']"
    );
    for (const element of [label, nativeItem]) {
      if (!element) {
        continue;
      }
      const color = getComputedStyle(element).color;
      if (color && color !== "transparent" && color !== "rgba(0, 0, 0, 0)") {
        return color;
      }
    }
    return "";
  }

  function creatorMenuContextKey(context) {
    if (context.deferredShort) {
      return `short:${context.deferredShort}`;
    }
    const owners = context.owners?.length > 0
      ? context.owners
      : [{ refs: context.refs, displayName: context.displayName }];
    return owners.map((owner) => {
      const blocked = matchingEntry(owner.refs, [owner.displayName]) ? "blocked" : "open";
      return `${identityKey(owner.refs)}:${blocked}`;
    }).join("|");
  }

  function menuStillMatches(context) {
    const { root } = context;
    if (!root.isConnected || isPromotedContentRoot(root)) return false;
    if (context.deferredShort) return compactShortPath(root) === context.deferredShort;
    if (context.shortPath && compactShortPath(root) !== context.shortPath) return false;
    if (root.matches(SHORTS_RENDERER_SELECTOR) && !shortsOwnerIsCurrent(root)) return false;
    const refs = context.watchMenu ? currentPageContext().refs : refsFromElement(root);
    return identityKey(refs) === identityKey(context.refs);
  }

  function ensureCreatorMenuItems(popup) {
    if (!popup) {
      return;
    }
    const context = state.pendingMenuContext;
    if (!state.enabled || !context || context.expiresAt < Date.now() || !menuStillMatches(context)) {
      popup.querySelectorAll(".cf-menu-item").forEach((item) => item.remove());
      delete popup.dataset.cfMenuContextKey;
      state.pendingMenuContext = null;
      return;
    }

    const contextKey = `${creatorMenuContextKey(context)}|${I18n.get("languageCode")}`;
    const existingItems = popup.querySelectorAll(".cf-menu-item");
    if (existingItems.length > 0 && popup.dataset.cfMenuContextKey === contextKey &&
        existingItems[0].__channelFenceRoot === context.root) {
      return;
    }
    existingItems.forEach((item) => item.remove());
    popup.dataset.cfMenuContextKey = contextKey;

    const host = popup.querySelector("#items, tp-yt-paper-listbox, [role='menu']") || popup;
    const menuTextColor = nativeMenuTextColor(host);
    if (context.deferredShort) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "cf-menu-item";
      button.__channelFenceRoot = context.root;
      button.dir = I18n.direction;
      button.lang = I18n.get("languageCode");
      button.setAttribute("role", "menuitem");
      button.setAttribute("aria-label", I18n.get("contentBlockShortCreator"));
      if (menuTextColor) {
        button.style.setProperty("--cf-menu-text-color", menuTextColor);
      }

      const symbol = document.createElement("span");
      symbol.className = "cf-menu-item__symbol";
      symbol.setAttribute("aria-hidden", "true");
      symbol.textContent = "\u2298";

      const label = document.createElement("span");
      label.className = "cf-menu-item__label";
      label.textContent = I18n.get("contentMenuBlockCreator");
      button.append(symbol, label);
      button.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        state.pendingMenuContext = null;
        closeCreatorMenu();
        if (menuStillMatches(context)) await blockCompactShortCreator(context.root);
      }, true);
      host.append(button);
      return;
    }

    const owners = context.owners?.length > 0
      ? context.owners
      : [{ refs: context.refs, displayName: context.displayName }];
    const showOwnerName = owners.length > 1;

    for (const owner of owners) {
      const existingEntry = matchingEntry(owner.refs, [owner.displayName]);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "cf-menu-item";
      button.__channelFenceRoot = context.root;
      button.dir = I18n.direction;
      button.lang = I18n.get("languageCode");
      button.setAttribute("role", "menuitem");
      button.setAttribute("aria-label", I18n.get(
        existingEntry ? "contentUnblockWithBrand" : "contentBlockWithBrand",
        owner.displayName
      ));
      if (menuTextColor) {
        button.style.setProperty("--cf-menu-text-color", menuTextColor);
      }

      const symbol = document.createElement("span");
      symbol.className = "cf-menu-item__symbol";
      symbol.setAttribute("aria-hidden", "true");
      symbol.textContent = "⊘";

      const label = document.createElement("span");
      label.className = "cf-menu-item__label";
      const messageKey = existingEntry
        ? (showOwnerName ? "contentMenuUnblockNamed" : "contentMenuUnblock")
        : (showOwnerName ? "contentMenuBlockNamed" : "contentMenuBlock");
      label.textContent = I18n.get(messageKey, owner.displayName);
      button.append(symbol, label);

      button.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        state.pendingMenuContext = null;
        closeCreatorMenu();
        if (!state.enabled || !menuStillMatches(context)) return;

        if (existingEntry) {
          if (await unblockCreator(existingEntry.aliases, existingEntry.blockedAt)) {
            showToast(I18n.get("contentUnblocked", Shared.labelForEntry(existingEntry)));
          }
          return;
        }
        await blockCreator(owner.refs, owner.displayName, context.shortPath);
      }, true);

      host.append(button);
    }
  }

  function processCreatorMenus() {
    document.querySelectorAll(MENU_POPUP_SELECTOR).forEach(ensureCreatorMenuItems);
  }

  function scheduleMenuScan() {
    if (state.menuScanScheduled) {
      return;
    }
    state.menuScanScheduled = true;
    requestAnimationFrame(() => {
      state.menuScanScheduled = false;
      processCreatorMenus();
    });
  }

  function buttonsOwnedByRoot(root) {
    return [...root.querySelectorAll(".cf-block-button")].filter((button) => {
      return button.__channelFenceRoot === root;
    });
  }

  function shortsActionsOwnedByRoot(root) {
    return [...root.querySelectorAll(".cf-shorts-action")].filter((action) => {
      return action.__channelFenceRoot === root;
    });
  }

  function identityKey(refs) {
    return Shared.uniqueRefs(refs).map((ref) => ref.key).sort().join("|");
  }

  function setAttributeIfChanged(element, name, value) {
    if (element.getAttribute(name) !== value) {
      element.setAttribute(name, value);
    }
  }

  function positionBlockButton(button, anchor, host, pageButton) {
    const position = pageButton ? "after" : state.blockButtonPosition;
    if (anchor?.matches("#attributed-channel-name, .ytContentMetadataViewModelMetadataRow")) {
      // A linkless collaboration shares one native byline. Keep its row in
      // place so inserting controls cannot change which metadata row is first.
      host = anchor;
      anchor = null;
    }
    if (button.parentElement === host && button.__channelFenceAnchor === anchor &&
        (pageButton || button.dataset.cfPosition === position)) {
      return;
    }
    if (!pageButton) {
      button.dataset.cfPosition = position;
    }
    if (anchor?.isConnected) {
      anchor.insertAdjacentElement(position === "before" ? "beforebegin" : "afterend", button);
    } else if (position === "before") {
      const firstNativeNode = [...host.childNodes]
        .find((node) => !node.classList?.contains("cf-block-button"));
      host.insertBefore(button, firstNativeNode || null);
    } else {
      host.append(button);
    }
    button.__channelFenceAnchor = anchor;
  }

  function ensureBlockButton(root, pageButton, ownerContext) {
    if (!state.enabled || !root) {
      return;
    }
    const pageContext = pageButton ? currentPageContext() : null;
    const displayName = ownerContext?.displayName ||
      pageContext?.displayName ||
      displayNameFromRoot(root, []);
    const refs = ownerContext?.refs || refsWithNameFallback([
      ...refsFromElement(root),
      ...(pageContext?.refs || [])
    ], displayName);
    if (refs.length === 0) {
      return;
    }
    const key = identityKey(refs);
    const host = ownerContext?.anchor?.parentElement || buttonHost(root, pageButton);
    if (!host || host.closest("#cf-hard-block-overlay")) {
      return;
    }
    const existingButton = buttonsOwnedByRoot(root)
      .find((button) => button.dataset.cfIdentity === key);
    if (existingButton) {
      existingButton.title = I18n.get("contentBlockWithBrand", displayName);
      setAttributeIfChanged(existingButton, "aria-label", I18n.get("contentBlockNamed", displayName));
      // Also reposition retained controls when the preference changes or
      // YouTube swaps a hidden metadata container for its visible replacement.
      positionBlockButton(existingButton, ownerContext?.anchor || null, host, pageButton);
      return;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = pageButton
      ? "cf-block-button cf-channel-header-block"
      : "cf-block-button";
    button.dataset.cfIdentity = key;
    button.__channelFenceRoot = root;
    button.__channelFenceAnchor = ownerContext?.anchor || null;
    button.title = I18n.get("contentBlockWithBrand", displayName);
    button.setAttribute("aria-label", I18n.get("contentBlockNamed", displayName));

    if (pageButton) {
      const icon = document.createElement("img");
      icon.className = "cf-channel-header-block__icon";
      icon.dataset.cfBrandIcon = "48";
      icon.src = chrome.runtime.getURL(Shared.iconPath(48, state.seasonalDecorations));
      icon.alt = "";
      icon.setAttribute("aria-hidden", "true");
      button.append(icon);
    } else {
      const symbol = document.createElement("span");
      symbol.className = "cf-block-button__symbol";
      symbol.setAttribute("aria-hidden", "true");
      symbol.textContent = "⊘";
      button.append(symbol);
    }

    button.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      if (!state.enabled || !root.isConnected || (!pageButton && isPromotedContentRoot(root))) return;
      const channelRouteRef = pageButton
        ? currentChannelRef()
        : null;
      if (pageButton && (state.navigationInProgress || (!channelRouteRef && root !== pageOwnerRoot()))) return;
      if (channelRouteRef) {
        const freshPageContext = channelPageContext(channelRouteRef);
        if (root !== freshPageContext.header) return;
        const [owner] = freshPageContext.owners;
        if (identityKey(owner.refs) !== key) return;
        await blockCreator(owner.refs, owner.displayName);
        return;
      }
      if (pageButton && root.matches(CHANNEL_PAGE_HEADER_SELECTOR)) return;

      const freshOwners = ownerContextsFromElement(root);
      const matchesPreviousIdentity = (candidate) => candidate.refs.some((ref) =>
        ownerContext?.refs.some((previousRef) => previousRef.key === ref.key));
      const freshOwner = ownerContext ? freshOwners.find(matchesPreviousIdentity) : null;
      if (ownerContext && !freshOwner) {
        scheduleScan();
        return;
      }
      const freshPageContext = pageButton && !ownerContext ? currentPageContext() : null;
      const freshDisplayName = freshOwner?.displayName ||
        freshPageContext?.displayName ||
        displayNameFromRoot(root, refs);
      const freshRefs = freshOwner?.refs || refsWithNameFallback([
        ...refsFromElement(root),
        ...(freshPageContext?.refs || [])
      ], freshDisplayName);
      await blockCreator(
        freshRefs,
        freshDisplayName
      );
    }, true);

    positionBlockButton(button, ownerContext?.anchor || null, host, pageButton);
  }

  function ensureCompactShortButton(root) {
    if (root.querySelector(COMPACT_SHORTS_SELECTOR)) {
      return;
    }
    const path = compactShortPath(root);
    const host = root.querySelector(
      ".shortsLockupViewModelHostOutsideMetadataMenu, [class*='MetadataMenu']"
    );
    if (!path || !host) {
      buttonsOwnedByRoot(root).forEach((button) => button.remove());
      return;
    }

    const key = `short:${path}`;
    const existingButton = buttonsOwnedByRoot(root)
      .find((button) => button.dataset.cfIdentity === key);
    if (existingButton) {
      existingButton.title = I18n.get("contentBlockShortCreator");
      setAttributeIfChanged(existingButton, "aria-label", I18n.get("contentBlockShortCreator"));
      return;
    }

    buttonsOwnedByRoot(root).forEach((button) => button.remove());
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cf-block-button cf-compact-shorts-block";
    button.dataset.cfIdentity = key;
    button.__channelFenceRoot = root;
    button.title = I18n.get("contentBlockShortCreator");
    button.setAttribute("aria-label", I18n.get("contentBlockShortCreator"));

    const symbol = document.createElement("span");
    symbol.className = "cf-block-button__symbol";
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = "\u2298";
    button.append(symbol);
    button.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      if (root.isConnected && compactShortPath(root) === path) await blockCompactShortCreator(root);
    }, true);
    host.before(button);
  }

  function shortsOwnerIsCurrent(root) {
    return !state.navigationInProgress && !state.shortsRouteSettleUntil &&
      !state.shortsUnresolvedRouteIdentity && currentShortsRouteIdentity() === shortsRouteIdentityFromUrl(state.currentUrl) &&
      root === pageOwnerRoot();
  }

  function ensureShortsAction(root, ownerContext) {
    if (!ownerContext || state.shortsUnresolvedRouteIdentity || state.shortsRouteSettleUntil) {
      shortsActionsOwnedByRoot(root).forEach((action) => action.remove());
      return;
    }

    const actionBar = root.querySelector("reel-action-bar-view-model");
    const refs = refsWithNameFallback(ownerContext.refs, ownerContext.displayName);
    if (!actionBar || refs.length === 0) {
      return;
    }

    const displayName = ownerContext.displayName || displayNameFromRoot(root, refs);
    const key = identityKey(refs);
    const ownedActions = shortsActionsOwnedByRoot(root);
    for (const action of ownedActions) {
      if (action.dataset.cfIdentity !== key) {
        action.remove();
      }
    }

    const existingAction = ownedActions.find((action) => action.dataset.cfIdentity === key);
    if (existingAction) {
      setAttributeIfChanged(existingAction, "dir", I18n.direction);
      setAttributeIfChanged(existingAction, "lang", I18n.get("languageCode"));
      const existingButton = existingAction.querySelector(".cf-shorts-action__button");
      existingAction.querySelector(".cf-shorts-action__label").textContent = I18n.get("contentBlock");
      existingButton.title = I18n.get("contentBlockWithBrand", displayName);
      setAttributeIfChanged(
        existingButton,
        "aria-label",
        I18n.get("contentBlockWithBrand", displayName)
      );
      if (existingAction.parentElement !== actionBar ||
          actionBar.firstElementChild !== existingAction) {
        actionBar.prepend(existingAction);
      }
      return;
    }

    const action = document.createElement("div");
    action.className = "cf-shorts-action";
    action.dir = I18n.direction;
    action.lang = I18n.get("languageCode");
    action.dataset.cfIdentity = key;
    action.__channelFenceRoot = root;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "cf-shorts-action__button";
    button.title = I18n.get("contentBlockWithBrand", displayName);
    button.setAttribute("aria-label", I18n.get("contentBlockWithBrand", displayName));

    const icon = document.createElement("img");
    icon.className = "cf-shorts-action__icon";
    icon.dataset.cfBrandIcon = "48";
    icon.src = chrome.runtime.getURL(Shared.iconPath(48, state.seasonalDecorations));
    icon.alt = "";
    icon.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.className = "cf-shorts-action__label";
    label.setAttribute("aria-hidden", "true");
    label.textContent = I18n.get("contentBlock");

    button.append(icon);
    action.append(button, label);

    button.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      if (!state.enabled || !shortsOwnerIsCurrent(root)) return;
      const freshOwner = ownerContextsFromElement(root).find((candidate) =>
        identityKey(candidate.refs) === key);
      if (freshOwner) await blockCreator(freshOwner.refs, freshOwner.displayName);
    }, true);

    actionBar.prepend(action);
  }

  function ensureOwnerButtons(root, pageButton, knownOwnerContexts) {
    const discoveredOwners = knownOwnerContexts ?? ownerContextsFromElement(root);
    const channelRouteRef = pageButton
      ? currentChannelRef()
      : null;
    const owners = channelRouteRef ? (() => {
      const context = channelPageContext(channelRouteRef);
      return [{
        refs: context.owners[0].refs,
        displayName: context.displayName,
        anchor: channelPageAnchorForRoute(root, channelRouteRef)
      }];
    })() : discoveredOwners.filter((context) => {
      if (pageButton || !context.anchor) {
        return true;
      }
      return context.anchor.closest(`${CONTENT_SELECTOR},${COMMENT_SELECTOR}`) === root;
    }).filter((context) => {
      return pageButton || !root.matches?.(CONTENT_SELECTOR) ||
        !ownerBelongsToCurrentChannel(context);
    });
    if (root.matches?.(COMPACT_SHORTS_SELECTOR)) {
      shortsActionsOwnedByRoot(root).forEach((action) => action.remove());
      if (!pageButton && state.channelPageIdentity && owners.length === 0) {
        buttonsOwnedByRoot(root).forEach((button) => button.remove());
        return;
      }
      ensureCompactShortButton(root);
      return;
    }
    if (discoveredOwners.length > 0 && owners.length === 0) {
      buttonsOwnedByRoot(root).forEach((button) => button.remove());
      shortsActionsOwnedByRoot(root).forEach((action) => action.remove());
      return;
    }

    const isCurrentShortsViewer = isShortsRoute() &&
      root.matches?.(SHORTS_RENDERER_SELECTOR);
    if (isCurrentShortsViewer) {
      buttonsOwnedByRoot(root).forEach((button) => button.remove());
      ensureShortsAction(root, owners[0] || null);
      return;
    }

    shortsActionsOwnedByRoot(root).forEach((action) => action.remove());
    const contexts = owners.length > 0 ? owners : (pageButton ? [null] : []);
    if (contexts.length === 0) {
      buttonsOwnedByRoot(root).forEach((button) => button.remove());
      shortsActionsOwnedByRoot(root).forEach((action) => action.remove());
      return;
    }
    const expectedKeys = new Set(
      contexts.filter(Boolean).map((context) => identityKey(context.refs))
    );

    for (const button of buttonsOwnedByRoot(root)) {
      if (expectedKeys.size > 0 && !expectedKeys.has(button.dataset.cfIdentity)) {
        button.remove();
      }
    }
    for (const context of contexts) {
      ensureBlockButton(root, pageButton, context);
    }
  }

  function processItem(item, isComment) {
    if (!isComment && dismissals.process(item)) {
      item.classList.remove("cf-youtube-offer");
      return;
    }
    const offer = !isComment && isYouTubeOffer(item);
    if (!isComment) item.classList.toggle("cf-youtube-offer", offer);
    if (!isComment && isPromotedContentRoot(item, offer)) {
      if (state.pendingMenuContext && item.contains(state.pendingMenuContext.root)) {
        state.pendingMenuContext = null;
        scheduleMenuScan();
      }
      item.classList.remove("cf-hidden-by-channelfence");
      item.querySelectorAll(".cf-block-button, .cf-shorts-action")
        .forEach((control) => control.remove());
      return;
    }
    const isCompactShort = Boolean(item.matches?.(COMPACT_SHORTS_SELECTOR));
    const compactPath = isCompactShort ? compactShortPath(item) : "";
    const discoveredOwners = ownerContextsFromElement(item);
    const compactContext = compactPath && !discoveredOwners.length
      ? state.compactShortContexts.get(compactPath)
      : null;
    const exactShortEntry = compactPath
      ? state.blockedLookup.byShortPath.get(compactPath) || null
      : null;
    if (state.enabled && isCompactShort && !discoveredOwners.length && !compactContext && !exactShortEntry) {
      inspectCompactShortCreator(item);
    }
    const refs = compactContext?.refs || refsFromElement(item, discoveredOwners);
    const ownerNames = compactContext?.displayName
      ? [compactContext.displayName]
      : ownerNamesFromElement(item, discoveredOwners);
    const collaborationNames = compactContext
      ? []
      : linklessCollaborationNames(item, discoveredOwners);
    const hasStableRef = refs.some((ref) => ref.type !== "name");
    const blocked = Boolean(
      exactShortEntry ||
      matchingEntry(refs, hasStableRef ? [] : ownerNames) ||
      // YouTube collaboration cards can expose a stable link for only one
      // creator while listing the remaining creators as attributed text. The
      // explicit collaboration marker makes name fallback safe for those
      // linkless collaborators without letting a same-named, different handle
      // match on ordinary cards.
      (collaborationNames.length > 0 && matchingEntry([], collaborationNames))
    );
    const isShortsViewer = isShortsRoute() && item.matches(SHORTS_RENDERER_SELECTOR);
    const shouldHide = state.enabled && blocked && (!isComment || state.hideComments) &&
      !isShortsViewer;
    if (isCompactShort) {
      if (!state.enabled || discoveredOwners.length || !state.compactShortLookups.has(compactPath)) {
        setCompactShortHidden(item, shouldHide);
      }
    } else {
      item.classList.toggle("cf-hidden-by-channelfence", shouldHide);
    }

    if (!state.enabled || blocked) {
      item.querySelectorAll(".cf-block-button, .cf-shorts-action")
        .forEach((button) => button.remove());
      return;
    }
    ensureOwnerButtons(item, false, discoveredOwners);
  }

  function pauseVisibleVideos() {
    for (const video of document.querySelectorAll("video")) {
      try {
        video.pause();
      } catch {
        // A detached player can reject media operations during navigation.
      }
    }
  }

  function removeOverlay() {
    document.getElementById("cf-hard-block-overlay")?.remove();
  }

  function showOverlay(entry) {
    clearWatchPending();
    pauseVisibleVideos();
    document.getElementById("cf-toast")?.remove();

    const existing = document.getElementById("cf-hard-block-overlay");
    if (existing?.dataset.mode === "creator" && existing.dataset.entryKey === entry.key &&
        existing.dataset.language === I18n.get("languageCode")) {
      return;
    }
    existing?.remove();

    const overlay = document.createElement("section");
    overlay.id = "cf-hard-block-overlay";
    overlay.dir = I18n.direction;
    overlay.lang = I18n.get("languageCode");
    overlay.dataset.mode = "creator";
    overlay.dataset.entryKey = entry.key;
    overlay.dataset.language = I18n.get("languageCode");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "cf-hard-block-title");

    const card = document.createElement("div");
    card.className = "cf-hard-block-card";

    const icon = document.createElement("div");
    icon.className = "cf-hard-block-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "⊘";

    const title = document.createElement("h1");
    title.id = "cf-hard-block-title";
    title.textContent = I18n.get("contentCreatorBlocked");

    const message = document.createElement("p");
    message.textContent = I18n.get("contentBlockedDescription", Shared.labelForEntry(entry));

    const actions = document.createElement("div");
    actions.className = "cf-hard-block-actions";

    const home = document.createElement("button");
    home.type = "button";
    home.textContent = I18n.get("contentGoHome");
    home.addEventListener("click", () => location.assign("/"));

    const unblock = document.createElement("button");
    unblock.type = "button";
    unblock.textContent = I18n.get("contentUnblockContinue");
    unblock.addEventListener("click", () => unblockCreator(entry.aliases));
    overlay.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      if (event.target === (event.shiftKey ? home : unblock)) {
        event.preventDefault();
        (event.shiftKey ? unblock : home).focus();
      }
    });

    actions.append(home, unblock);
    card.append(icon, title, message, actions);
    overlay.append(card);
    (document.body || document.documentElement).append(overlay);
    home.focus();
  }

  function clearBlockedShortSkip() {
    clearTimeout(state.blockedShortSkipTimer);
    state.blockedShortSkipTimer = null;
    state.blockedShortSkipKey = "";
    state.blockedShortAdvanceAttempted = false;
    state.blockedShortScrollAttempted = false;
    clearBlockedShortScrollRecovery();
  }

  function clearBlockedShortScrollRecovery() {
    state.blockedShortScrollRecovery?.cleanup();
    state.blockedShortScrollRecovery = null;
  }

  function blockedShortScrollPosition(scroller, source) {
    // Native startup can remove space above the current cell and rebase
    // scrollTop without moving that Short within the viewer.
    return source
      ? source.getBoundingClientRect().top - scroller.getBoundingClientRect().top
      : scroller.scrollTop;
  }

  function observeBlockedShortScrollReset(sourceRouteIdentity) {
    const scroller = shortsScroller();
    if (!scroller) {
      return;
    }
    const renderer = currentShortsRenderer();
    const slot = renderer?.closest(".ytdShortsCarouselPlayerSlot");
    const source = slot
      ? scroller.querySelector(".ytdShortsCarouselActiveThumbnail")?.closest(".ytdShortsCarouselSlide")
      : renderer?.closest(".reel-video-in-sequence-new");
    const sourceId = slot ? source?.getAttribute("data-index") : source?.id;
    const sequence = /^-?\d+$/.test(sourceId)
      ? { renderer, source, slot: slot || source, parent: source.parentElement,
        sourceId, carousel: Boolean(slot), ownerKeys: currentShortsDomOwnerKeys(renderer), target: null }
      : null;
    // An unknown carousel source cannot safely use a relative Next retry.
    if (scroller.matches("ytd-shorts-carousel") && !sequence) {
      return;
    }
    const origin = blockedShortScrollPosition(scroller, sequence?.source);
    const inputEvents = ["pointerdown", "wheel", "keydown"];
    let moved = false;
    const onScroll = () => {
      if (state.navigationInProgress || currentShortsRouteIdentity() !== sourceRouteIdentity) {
        return;
      }
      const distance = Math.abs(blockedShortScrollPosition(scroller, sequence?.source) - origin);
      // Ignore fractional-pixel rounding around the original scroll position.
      if (distance > 2) {
        moved = true;
        observation.resetAt = 0;
      } else if (moved) {
        // YouTube can consume its first Next scroll while initializing layout.
        // Without a fixed destination, only a move and reset warrants recovery.
        moved = false;
        observation.resetAt = Date.now();
      }
    };
    const cancelOnInput = (event) => {
      if (event.isTrusted) {
        clearBlockedShortScrollRecovery();
      }
    };
    const observation = {
      resetAt: 0,
      restored: false,
      scroller,
      origin,
      sequence,
      cleanup: () => {
        scroller.removeEventListener("scroll", onScroll);
        for (const type of inputEvents) {
          document.removeEventListener(type, cancelOnInput, true);
        }
      }
    };
    state.blockedShortScrollRecovery = observation;
    captureBlockedShortTarget(observation);
    scroller.addEventListener("scroll", onScroll, { passive: true });
    for (const type of inputEvents) {
      document.addEventListener(type, cancelOnInput, { capture: true, passive: true });
    }
  }

  function captureBlockedShortTarget(recovery) {
    const sequence = recovery.sequence;
    if (!sequence) {
      return null;
    }
    const { renderer, source, slot, parent, sourceId, carousel, ownerKeys } = sequence;
    const indexOf = (item) => carousel ? item?.getAttribute("data-index") : item?.id;
    if (!recovery.scroller.isConnected || !recovery.scroller.contains(parent) ||
      source.parentElement !== parent || indexOf(source) !== sourceId ||
      !slot.isConnected || !slot.contains(renderer) || currentShortsRenderer() !== renderer ||
      !sameStringKeys(currentShortsDomOwnerKeys(renderer), ownerKeys) ||
      (carousel && (!source.querySelector(".ytdShortsCarouselActiveThumbnail") ||
        Math.abs(slot.getBoundingClientRect().top - source.getBoundingClientRect().top) > 2))) {
      return null;
    }
    // Keep the original source while a late destination is loading. Once a
    // target is captured, never substitute a replaced or reordered cell.
    const target = sequence.target || source.nextElementSibling;
    const selector = carousel ? ".ytdShortsCarouselSlide" : ".reel-video-in-sequence-new";
    if (!target?.matches(selector) || target.parentElement !== parent ||
      source.nextElementSibling !== target ||
      !/^-?\d+$/.test(indexOf(target)) ||
      Number(indexOf(target)) !== Number(sourceId) + 1) {
      return null;
    }
    sequence.target = target;
    return target;
  }

  function restoreBlockedShortTarget(recovery) {
    const target = captureBlockedShortTarget(recovery);
    if (!target) {
      return false;
    }
    const { source } = recovery.sequence;
    const targetBounds = target.getBoundingClientRect();
    if (!targetBounds.height || targetBounds.top <= source.getBoundingClientRect().top) {
      return false;
    }
    // YouTube's Next control scrolls to this same sequence cell. Keep that
    // destination even if native layout consumed the first attempt.
    target.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    return true;
  }

  function clearBlockedShortFailedOpen() {
    state.blockedShortFailedOpenKey = "";
  }

  function clearShortsRouteSettle() {
    clearTimeout(state.shortsRouteSettleTimer);
    state.shortsRouteSettleTimer = null;
    state.shortsRouteSettleUntil = 0;
    state.shortsRoutePreviousOwnerKeys = [];
  }

  function clearUnresolvedShortsIdentity() {
    state.shortsUnresolvedRouteIdentity = "";
    state.shortsUnresolvedOwnerKeys = [];
  }

  function markShortsRouteSettling() {
    clearShortsRouteSettle();
    clearUnresolvedShortsIdentity();
    if (!state.enabled || !isShortsRoute()) {
      clearWatchPending();
      return;
    }
    holdWatchPending();
    state.shortsRoutePreviousOwnerKeys = [...state.shortsStableOwnerKeys];
    state.shortsRouteRenderer = currentShortsRenderer();
    state.shortsRouteOwnerMutationVersion = shortsOwnerMutationVersion(
      state.shortsRouteRenderer
    );
    state.shortsRouteSettleUntil = Date.now() + SHORTS_IDENTITY_MAX_SETTLE_MS;
    state.shortsRouteSettleTimer = setTimeout(() => {
      state.shortsRouteSettleTimer = null;
      scheduleScan();
    }, SHORTS_IDENTITY_MAX_SETTLE_MS);
  }

  function shortsRouteIsSettling() {
    if (!state.shortsRouteSettleUntil) {
      return false;
    }
    if (!state.enabled || !isShortsRoute()) {
      clearShortsRouteSettle();
      clearUnresolvedShortsIdentity();
      return false;
    }

    const renderer = currentShortsRenderer();
    const currentOwnerKeys = currentShortsDomOwnerKeys(renderer);
    const ownerChanged = currentOwnerKeys.length > 0 && (
      state.shortsRoutePreviousOwnerKeys.length === 0 ||
      !sameStringKeys(currentOwnerKeys, state.shortsRoutePreviousOwnerKeys)
    );
    const rendererChanged = Boolean(renderer && state.shortsStableRenderer &&
      renderer !== state.shortsStableRenderer);
    const ownerRerendered = renderer === state.shortsRouteRenderer &&
      shortsOwnerMutationVersion(renderer) > state.shortsRouteOwnerMutationVersion;
    if (currentOwnerKeys.length > 0 && shortsRendererMatchesRoute(renderer) &&
      (ownerChanged || rendererChanged || ownerRerendered)) {
      state.shortsStableOwnerKeys = currentOwnerKeys;
      state.shortsStableRenderer = renderer;
      clearUnresolvedShortsIdentity();
      clearShortsRouteSettle();
      return false;
    }
    if (Date.now() >= state.shortsRouteSettleUntil) {
      // Without an owner signal tied to this Short, fail open instead of using
      // the previous renderer's creator and potentially skipping allowed content.
      state.shortsUnresolvedRouteIdentity = currentShortsRouteIdentity();
      state.shortsUnresolvedOwnerKeys = [...state.shortsRoutePreviousOwnerKeys];
      state.shortsRouteRenderer = renderer;
      state.shortsRouteOwnerMutationVersion = shortsOwnerMutationVersion(renderer);
      clearShortsRouteSettle();
      clearWatchPending();
      return false;
    }
    return true;
  }

  function syncCurrentRoute() {
    if (location.href === state.currentUrl) {
      return false;
    }
    dismissals.reset();
    const previousShortsIdentity = shortsRouteIdentityFromUrl(state.currentUrl);
    const nextShortsIdentity = currentShortsRouteIdentity();
    const sameShortsRoute = Boolean(previousShortsIdentity && nextShortsIdentity &&
      previousShortsIdentity === nextShortsIdentity);
    if (state.channelPageIdentity && new URL(state.currentUrl).pathname !== location.pathname) {
      state.previousChannelKeys = state.channelPageIdentity.stableKeys;
    }
    state.currentUrl = location.href;
    if (sameShortsRoute) {
      return true;
    }
    state.channelPageIdentity = null;
    state.pendingMenuContext = null;
    clearBlockedShortSkip();
    clearBlockedShortFailedOpen();
    removeOverlay();
    markWatchPending();
    if (isShortsRoute()) {
      markShortsRouteSettling();
    } else {
      clearShortsRouteSettle();
      clearUnresolvedShortsIdentity();
      state.shortsStableOwnerKeys = [];
      state.shortsStableRenderer = null;
      state.shortsRouteRenderer = null;
    }
    return true;
  }

  function scrollTowardNextShort() {
    const scroller = shortsScroller();
    if (!scroller) {
      return false;
    }

    const renderers = [...document.querySelectorAll(`ytd-shorts ${SHORTS_RENDERER_SELECTOR}`)];
    const current = currentShortsRenderer();
    const currentIndex = renderers.indexOf(current);
    const next = currentIndex >= 0 ? renderers[currentIndex + 1] : null;
    if (next) {
      next.scrollIntoView({ behavior: "auto", block: "center" });
    } else {
      scroller.scrollBy({
        top: Math.max(scroller.clientHeight, 640),
        behavior: "auto"
      });
    }
    return true;
  }

  function attemptBlockedShortAdvance(sourceRouteIdentity, skipKey, startedAt) {
    if (state.blockedShortSkipKey !== skipKey || !isShortsRoute()) {
      return;
    }
    if (currentShortsRouteIdentity() !== sourceRouteIdentity) {
      syncCurrentRoute();
      scheduleScan();
      return;
    }
    if (location.href !== state.currentUrl) {
      syncCurrentRoute();
    }
    if (Date.now() - startedAt >= BLOCKED_SHORT_MAX_WAIT_MS) {
      const failedOpenKey = state.blockedShortSkipKey;
      clearBlockedShortSkip();
      state.blockedShortFailedOpenKey = failedOpenKey;
      clearWatchPending();
      // YouTube may not have another Short ready. Stay on the current route
      // rather than unexpectedly ejecting the user to Home.
      return;
    }

    if (state.navigationInProgress) {
      state.blockedShortSkipTimer = setTimeout(() => {
        state.blockedShortSkipTimer = null;
        attemptBlockedShortAdvance(sourceRouteIdentity, skipKey, startedAt);
      }, BLOCKED_SHORT_RETRY_MS);
      return;
    }

    const nextButton = document.querySelector(
      "ytd-shorts #navigation-button-down button"
    );
    const nextButtonEnabled = nextButton && !nextButton.disabled &&
      nextButton.getAttribute("aria-disabled") !== "true";
    const waitedForControls = Date.now() - startedAt >= BLOCKED_SHORT_CONTROL_WAIT_MS;
    const advanceAlreadyAttempted = state.blockedShortAdvanceAttempted ||
      state.blockedShortScrollAttempted;
    const recovery = state.blockedShortScrollRecovery;
    const resetSettled = recovery?.resetAt &&
      Date.now() - recovery.resetAt >= BLOCKED_SHORT_RETRY_MS;
    const target = recovery && captureBlockedShortTarget(recovery);
    const targetStillAtOrigin = target && waitedForControls && !recovery.restored &&
      Math.abs(blockedShortScrollPosition(recovery.scroller, recovery.sequence.source) -
        recovery.origin) <= 2;
    if (!advanceAlreadyAttempted && nextButtonEnabled) {
      state.blockedShortAdvanceAttempted = true;
      observeBlockedShortScrollReset(sourceRouteIdentity);
      nextButton.click();
    } else if (nextButtonEnabled && (targetStillAtOrigin ||
      (resetSettled && (target || !recovery.sequence)))) {
      if (recovery.sequence) {
        // Restore only the captured target, never "next" relative to a
        // potentially newer native video index.
        // Keep observing native resets, including one that consumes this scroll.
        // An unchanged position alone must not repeat an issued restoration.
        if (restoreBlockedShortTarget(recovery)) {
          recovery.restored = true;
          recovery.resetAt = 0;
        }
      } else if (resetSettled) {
        clearBlockedShortScrollRecovery();
        nextButton.click();
      }
    } else if (!advanceAlreadyAttempted && waitedForControls &&
      scrollTowardNextShort()) {
      state.blockedShortScrollAttempted = true;
    }

    state.blockedShortSkipTimer = setTimeout(() => {
      state.blockedShortSkipTimer = null;
      attemptBlockedShortAdvance(sourceRouteIdentity, skipKey, startedAt);
    }, BLOCKED_SHORT_RETRY_MS);
  }

  function advancePastBlockedShort(entry) {
    const sourceRouteIdentity = currentShortsRouteIdentity();
    const skipKey = `${sourceRouteIdentity}|${entry.key}`;

    if (state.blockedShortFailedOpenKey === skipKey) {
      clearWatchPending();
      removeOverlay();
      return;
    }

    holdWatchPending();
    removeOverlay();

    if (state.blockedShortSkipKey === skipKey) {
      return;
    }
    clearBlockedShortSkip();
    state.blockedShortSkipKey = skipKey;
    attemptBlockedShortAdvance(sourceRouteIdentity, skipKey, Date.now());
  }

  function applyRouteGuard() {
    syncCurrentRoute();
    if (state.navigationInProgress) {
      removeOverlay();
      return;
    }

    if (!state.enabled) {
      clearBlockedShortSkip();
      clearShortsRouteSettle();
      clearUnresolvedShortsIdentity();
      clearWatchPending();
      removeOverlay();
      return;
    }

    if (state.blocked.length === 0) clearWatchPending();

    if (isShortsRoute() && shortsRouteIsSettling()) {
      holdWatchPending();
      removeOverlay();
      return;
    }

    const context = currentPageContext();
    if (isShortsRoute() &&
      state.shortsUnresolvedRouteIdentity === currentShortsRouteIdentity() &&
      context.refs.length === 0) {
      clearWatchPending();
      removeOverlay();
      return;
    }
    if (isShortsRoute()) {
      rememberCurrentShortsOwner();
    }
    const channelRef = currentChannelRef();
    const pathIsChannel = Boolean(channelRef);
    const routeNeedsIdentity = pathIsChannel || isWatchLikeRoute();
    const owner = pathIsChannel ? context.header : routeNeedsIdentity && pageOwnerRoot();
    for (const button of document.querySelectorAll(".cf-channel-header-block")) {
      if (button.__channelFenceRoot !== owner) button.remove();
    }
    if (!routeNeedsIdentity) {
      clearWatchPending();
      removeOverlay();
      return;
    }

    const entry = matchingEntry(context.refs);
    if (entry && pathIsChannel) repairCanonicalChannelEntryLabel(entry, context);
    if (entry) {
      if (isShortsRoute()) {
        advancePastBlockedShort(entry);
        return;
      }
      showOverlay(entry);
      return;
    }

    if (state.blockedShortSkipKey) {
      clearBlockedShortSkip();
      clearWatchPending();
    }

    removeOverlay();
    if (pathIsChannel || context.refs.length > 0) {
      clearWatchPending();
    }

    if (owner) {
      ensureOwnerButtons(owner, true);
    }
  }

  function pathFromElement(element) {
    if (!element) {
      return "";
    }
    const anchor = element.matches?.("a") ? element : element.querySelector?.("a");
    const value = anchor?.href || anchor?.getAttribute?.("href") || "";
    try {
      return new URL(value, location.href).pathname;
    } catch {
      return "";
    }
  }

  function hasDirectShortsLink(root) {
    if (!root) {
      return false;
    }
    const anchors = root.matches?.("a") ? [root] : [...root.querySelectorAll("a")];
    return anchors.some((anchor) => pathFromElement(anchor).startsWith("/shorts/"));
  }

  function clearHiddenShorts(root = document) {
    const items = [];
    if (root instanceof Element && root.matches(".cf-hidden-shorts-by-channelfence")) {
      items.push(root);
    }
    root.querySelectorAll?.(".cf-hidden-shorts-by-channelfence").forEach((item) => {
      items.push(item);
    });
    items.forEach((item) => item.classList.remove("cf-hidden-shorts-by-channelfence"));
  }

  function shouldHideShortsItem(item) {
    // Opening a channel's Shorts tab is an explicit choice, like the viewer.
    if (!state.enabled || !state.hideHomeShorts || isShortsRoute()) return false;
    if (/^\/(?:(?:@|%40)[^/]+|(?:channel|c|user)\/[^/]+)\/shorts\/?$/.test(location.pathname) ||
        (/\/shorts\/?$/.test(location.pathname) && vanityChannelName())) {
      return false;
    }
    if (item.matches(SEARCH_PANEL_CARD)) {
      // YouTube sometimes links the same Short as /watch in the search panel.
      // Only hide that card when this search also identifies it as a Short.
      const search = location.pathname === "/results" && item.closest("ytd-search");
      if (!search) return false;
      const link = item.querySelector("a[href*='/watch?']");
      if (!link || link.origin !== location.origin || link.pathname !== "/watch") return false;
      const id = new URLSearchParams(link.search).get("v");
      if (!id || !/^[\w-]+$/.test(id)) return false;
      return [...search.querySelectorAll(`a[href*='/shorts/${id}']`)].some((other) =>
        !other.closest(SEARCH_PANEL_CARD) && Shared.normalizeShortPath(other.href) === "/shorts/" + id);
    }
    if (item.matches("ytd-rich-section-renderer")) {
      return Boolean(item.querySelector(SHORTS_SHELF_SELECTOR)) || hasDirectShortsLink(item);
    }
    if (item.matches(SHORTS_SHELF_SELECTOR)) {
      const knownShortsShelf = item.matches(
        "ytd-reel-shelf-renderer, ytd-rich-shelf-renderer[is-shorts], " +
        "yt-horizontal-list-renderer[is-shorts]"
      );
      return knownShortsShelf || hasDirectShortsLink(item);
    }
    return item.matches(SHORTS_CARD_SELECTOR) && hasDirectShortsLink(item);
  }

  function processShortsVisibilityWithin(root) {
    const items = new Set();
    if (root instanceof Element && root.matches(SHORTS_VISIBILITY_SELECTOR)) {
      items.add(root);
    }
    root.querySelectorAll?.(SHORTS_VISIBILITY_SELECTOR).forEach((item) => items.add(item));
    for (const item of items) {
      item.classList.toggle(
        "cf-hidden-shorts-by-channelfence",
        shouldHideShortsItem(item)
      );
    }
  }

  function processShortsVisibility() {
    processShortsVisibilityWithin(document);
  }

  function refreshBrandIcons() {
    if (!state.settingsReady) return;
    const path = Shared.iconPath(48, state.seasonalDecorations);
    // A long-lived tab may return to focus in a different month without a
    // browser tab activation. Refresh the toolbar once when its artwork changes.
    if (state.brandIconPath && state.brandIconPath !== path) {
      chrome.runtime.sendMessage({ type: "CF_SYNC_ICON" }).catch(() => undefined);
    }
    state.brandIconPath = path;
    const url = chrome.runtime.getURL(path);
    for (const icon of document.querySelectorAll(".cf-channel-header-block__icon, .cf-shorts-action__icon, .cf-dismiss-block img")) {
      if (icon.src !== url) icon.src = url;
    }
  }

  function syncHomeAppearance() {
    const active = state.enabled && location.pathname === "/";
    const root = document.documentElement;
    root.classList.toggle("cf-hide-home-ads", active && state.hideHomeAds);
    root.classList.toggle("cf-hide-home-promotions", active && state.hideHomePromotions);
    root.classList.toggle("cf-hide-watch-promotions",
      state.enabled && location.pathname === "/watch" && state.hideHomePromotions);
    root.classList.toggle("cf-compact-home-grid", active && state.compactHomeGrid);
    if (active && state.compactHomeGrid) {
      root.setAttribute("data-cf-home-size", state.compactHomeSize);
    } else {
      root.removeAttribute("data-cf-home-size");
    }
  }

  function scan() {
    state.scanScheduled = false;
    state.mutationRoots.clear();
    state.mutationShortsRoots.clear();
    state.mutationRouteDirty = false;

    if (!state.settingsReady) {
      return;
    }

    syncCurrentRoute();

    syncHomeAppearance();
    refreshBrandIcons();
    globalThis.ChannelFenceLikedVideos.sync(state.enabled && state.restoreLikedVideos);

    if (!state.enabled) {
      dismissals.reset();
      document.querySelectorAll(".cf-hidden-by-channelfence").forEach((item) => {
        item.classList.remove("cf-hidden-by-channelfence");
      });
      document.querySelectorAll(".cf-compact-short-pending").forEach((item) => {
        item.classList.remove("cf-compact-short-pending");
      });
      document.querySelectorAll("grid-shelf-view-model").forEach(reflowCompactShortShelf);
      document.querySelectorAll(".cf-block-button").forEach((button) => button.remove());
      document.querySelectorAll(".cf-shorts-action").forEach((action) => action.remove());
      document.querySelectorAll(".cf-menu-item").forEach((button) => button.remove());
      clearHiddenShorts();
      state.pendingMenuContext = null;
      applyRouteGuard();
      return;
    }

    refreshChannelPageIdentity();
    processShortsVisibility();
    document.querySelectorAll(CONTENT_SELECTOR).forEach((item) => processItem(item, false));
    document.querySelectorAll(COMMENT_SELECTOR).forEach((item) => processItem(item, true));
    processCreatorMenus();
    applyRouteGuard();
  }

  function scheduleScan() {
    if (state.scanScheduled) {
      return;
    }
    state.scanScheduled = true;
    requestAnimationFrame(scan);
  }

  const CHANNELFENCE_ELEMENT_SELECTOR = [
    ".cf-liked-videos",
    ".cf-dismiss-block",
    ".cf-block-button",
    ".cf-shorts-action",
    ".cf-menu-item",
    "#cf-toast",
    "#cf-hard-block-overlay"
  ].join(",");

  function isChannelFenceNode(node) {
    const element = node instanceof Element ? node : node?.parentElement;
    return Boolean(element?.closest?.(CHANNELFENCE_ELEMENT_SELECTOR));
  }

  function elementContainsShortsOwnerIdentity(element) {
    if (!(element instanceof Element)) {
      return false;
    }
    if (element.matches("yt-reel-channel-bar-view-model")) {
      return true;
    }
    const anchors = element.matches("a")
      ? [element]
      : [...element.querySelectorAll("a")];
    return anchors.some((anchor) => Boolean(Shared.normalizeChannelRef(
      anchor.href || anchor.getAttribute("href"),
      location.href
    )));
  }

  function mutationTouchesShortsOwner(mutation) {
    const ownerSelector = "ytd-shorts yt-reel-channel-bar-view-model";
    const target = mutation.target instanceof Element
      ? mutation.target
      : mutation.target.parentElement;
    const ownerBar = target?.closest?.(ownerSelector);
    if (mutation.type === "attributes") {
      return Boolean(ownerBar && target?.matches?.("a") &&
        elementContainsShortsOwnerIdentity(target));
    }
    if (ownerBar && target?.matches?.("a") &&
      elementContainsShortsOwnerIdentity(target)) {
      // Text replacement inside the creator link is reported as child-list churn.
      return true;
    }
    return [...mutation.addedNodes, ...mutation.removedNodes].some((node) => {
      if (!(node instanceof Element)) {
        return false;
      }
      if (node.matches?.("yt-reel-channel-bar-view-model") ||
        node.querySelector?.("yt-reel-channel-bar-view-model")) {
        return true;
      }
      return Boolean(ownerBar && elementContainsShortsOwnerIdentity(node));
    });
  }

  function shortsOwnerRendererForMutation(mutation) {
    const target = mutation.target instanceof Element
      ? mutation.target
      : mutation.target.parentElement;
    const targetRenderer = target?.closest?.(SHORTS_RENDERER_SELECTOR);
    if (targetRenderer) {
      return targetRenderer;
    }
    for (const node of [...mutation.addedNodes, ...mutation.removedNodes]) {
      if (!(node instanceof Element)) {
        continue;
      }
      if (node.matches?.(SHORTS_RENDERER_SELECTOR)) {
        return node;
      }
      const nestedRenderer = node.querySelector?.(SHORTS_RENDERER_SELECTOR);
      if (nestedRenderer) {
        return nestedRenderer;
      }
    }
    return null;
  }

  function addMutationRoots(element, selector, collection, includeDescendants) {
    const closest = element.closest?.(selector);
    if (closest) {
      collection.add(closest);
    }
    if (element.matches?.(selector)) {
      collection.add(element);
    }
    if (includeDescendants) {
      element.querySelectorAll?.(selector).forEach((root) => collection.add(root));
    }
  }

  function scheduleMutationFlush() {
    if (state.mutationScanScheduled || state.scanScheduled) {
      return;
    }
    state.mutationScanScheduled = true;
    requestAnimationFrame(flushMutationScan);
  }

  function scheduleMutationElement(element, includeDescendants = false) {
    if (!(element instanceof Element) || isChannelFenceNode(element)) {
      return;
    }

    addMutationRoots(
      element,
      MUTATION_ROOT_SELECTOR,
      state.mutationRoots,
      includeDescendants
    );
    const thread = element.closest(COMMENT_THREAD_SELECTOR);
    if (thread) state.mutationRoots.add(thread);
    // Both a rich-item wrapper and its nested lockup can be hidden. YouTube
    // reuses the inner byline, so refresh containing cards as well to release
    // an old block when that same wrapper starts showing an allowed creator.
    let ancestor = element.closest?.(CONTENT_SELECTOR)?.parentElement?.closest(CONTENT_SELECTOR);
    while (ancestor) {
      state.mutationRoots.add(ancestor);
      if (state.hideHomeShorts) state.mutationShortsRoots.add(ancestor);
      ancestor = ancestor.parentElement?.closest(CONTENT_SELECTOR);
    }
    addMutationRoots(
      element,
      SHORTS_VISIBILITY_SELECTOR,
      state.mutationShortsRoots,
      includeDescendants
    );

    const pageOwnerChanged = isShortsRoute()
      ? Boolean(
        element.closest?.("yt-reel-channel-bar-view-model") ||
        ((state.shortsRouteSettleUntil || state.shortsUnresolvedRouteIdentity) &&
          element.matches("a[href]") && element.closest(SHORTS_RENDERER_SELECTOR)) ||
        (includeDescendants && element.querySelector?.("yt-reel-channel-bar-view-model"))
      )
      : (() => {
        const channelPath = Shared.normalizeChannelRef(location.href) || vanityChannelName();
        const ownerSelector = channelPath
          ? [CHANNEL_PAGE_HEADER_SELECTOR, CHANNEL_URL_SELECTOR, CHANNEL_ID_SELECTOR].join(",")
          : PAGE_OWNER_SELECTOR;
        return (channelPath || isWatchLikeRoute()) && Boolean(
          element.closest?.(ownerSelector) ||
          element.matches?.(ownerSelector) ||
          (includeDescendants && element.querySelector?.(ownerSelector)) ||
          element.matches?.("meta[itemprop='channelId'], meta[itemprop='videoId']") ||
          (includeDescendants && element.querySelector?.("meta[itemprop='channelId'], meta[itemprop='videoId']"))
        );
      })();
    if (pageOwnerChanged) {
      state.mutationRouteDirty = true;
    }
    scheduleMutationFlush();
  }

  function flushMutationScan() {
    state.mutationScanScheduled = false;
    if (state.scanScheduled) {
      return;
    }

    const roots = [...state.mutationRoots];
    const shortsRoots = [...state.mutationShortsRoots];
    const routeDirty = state.mutationRouteDirty;
    state.mutationRoots.clear();
    state.mutationShortsRoots.clear();
    state.mutationRouteDirty = false;

    if (!state.settingsReady) {
      return;
    }

    if (roots.some((root) => root.matches(GUIDE_SELECTOR))) {
      globalThis.ChannelFenceLikedVideos.sync(state.enabled && state.restoreLikedVideos);
    }
    if (routeDirty) {
      syncCurrentRoute();
      refreshChannelPageIdentity();
    }

    // The panel and its matching Short may load or disappear independently.
    if (state.enabled && state.hideHomeShorts && location.pathname === "/results" &&
        shortsRoots.some((root) => !root.matches(SEARCH_PANEL_CARD))) {
      document.querySelectorAll(SEARCH_PANEL_CARD).forEach((card) => {
        if (!shortsRoots.includes(card)) shortsRoots.push(card);
      });
    }
    shortsRoots.filter((root) => root.isConnected)
      .forEach((root) => processShortsVisibilityWithin(root));
    for (const root of roots) {
      if (!root.isConnected) {
        continue;
      }
      if (root.matches(MENU_POPUP_SELECTOR)) {
        ensureCreatorMenuItems(root);
      } else if (root.matches(COMMENT_SELECTOR)) {
        processItem(root, true);
      } else if (root.matches(CONTENT_SELECTOR)) {
        processItem(root, false);
      }
    }
    if (routeDirty) {
      applyRouteGuard();
    }
    if (state.pendingMenuContext && roots.includes(state.pendingMenuContext.root) &&
        !menuStillMatches(state.pendingMenuContext)) {
      state.pendingMenuContext = null;
      processCreatorMenus();
    }
  }

  async function blockCreator(refs, displayName, shortPath) {
    const entry = Shared.createBlockedEntry(
      refs,
      displayName,
      undefined,
      shortPath ? [shortPath] : []
    );
    if (!entry) {
      showToast(I18n.get("contentUnidentifiedCreator"));
      return false;
    }
    try {
      if (!await Shared.updateBlockList({ action: "add", entry })) {
        showToast(I18n.get("alreadyBlocked", Shared.labelForEntry(entry)));
        return true;
      }
    } catch {
      showToast(I18n.get("couldNotAddCreator"));
      return false;
    }
    if (document.getElementById("cf-hard-block-overlay")) return true;
    showToast(I18n.get("contentBlocked", Shared.labelForEntry(entry)), {
      label: I18n.get("contentUndo"),
      action: () => unblockCreator(entry.aliases, entry.blockedAt)
    });
    return true;
  }

  async function unblockCreator(refs, blockedAt) {
    try {
      return await Shared.updateBlockList({ action: "remove", refs, blockedAt });
    } catch {
      showToast(I18n.get("unavailable"));
      return false;
    }
  }

  function showToast(message, action) {
    clearTimeout(state.toastTimer);
    document.getElementById("cf-toast")?.remove();

    const toast = document.createElement("div");
    toast.id = "cf-toast";
    toast.dir = I18n.direction;
    toast.lang = I18n.get("languageCode");
    toast.setAttribute("role", "status");

    const text = document.createElement("span");
    text.textContent = message;
    toast.append(text);

    if (action) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = action.label;
      button.addEventListener("click", async () => {
        toast.remove();
        await action.action();
      });
      toast.append(button);
    }

    (document.body || document.documentElement).append(toast);
    state.toastTimer = setTimeout(() => toast.remove(), 6000);
  }

  function scheduleStorageScan() {
    if (document.visibilityState === "hidden") {
      state.scanWhenVisible = true;
      return;
    }

    if (isShortsRoute() && shortsRouteIsSettling()) {
      holdWatchPending();
      removeOverlay();
      return;
    }
    state.scanWhenVisible = false;
    scheduleScan();
  }

  I18n.onChange(() => {
    requestActionUpdate();
    scheduleStorageScan();
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") {
      return;
    }
    if (changes[Shared.STORAGE.enabled]) {
      const nextEnabled = changes[Shared.STORAGE.enabled].newValue !== false;
      if (state.enabled !== nextEnabled) {
        clearBlockedShortFailedOpen();
      }
      state.enabled = nextEnabled;
    }
    if (changes[Shared.STORAGE.hideComments]) {
      state.hideComments = changes[Shared.STORAGE.hideComments].newValue !== false;
    }
    if (changes[Shared.STORAGE.hideHomeShorts]) {
      state.hideHomeShorts = changes[Shared.STORAGE.hideHomeShorts].newValue === true;
    }
    if (changes[Shared.STORAGE.hideHomeAds]) {
      state.hideHomeAds = changes[Shared.STORAGE.hideHomeAds].newValue === true;
    }
    if (changes[Shared.STORAGE.restoreLikedVideos]) {
      state.restoreLikedVideos = changes[Shared.STORAGE.restoreLikedVideos].newValue !== false;
    }
    if (changes[Shared.STORAGE.hideHomePromotions]) {
      state.hideHomePromotions = changes[Shared.STORAGE.hideHomePromotions].newValue === true;
    }
    if (changes[Shared.STORAGE.compactHomeGrid]) {
      state.compactHomeGrid = changes[Shared.STORAGE.compactHomeGrid].newValue === true;
    }
    if (changes[Shared.STORAGE.compactHomeSize]) {
      const size = changes[Shared.STORAGE.compactHomeSize].newValue;
      state.compactHomeSize = ["small", "large"].includes(size) ? size : "medium";
    }
    if (changes[Shared.STORAGE.blockButtonPosition]) {
      state.blockButtonPosition = changes[Shared.STORAGE.blockButtonPosition].newValue === "after"
        ? "after" : "before";
    }
    if (changes[Shared.STORAGE.showBlockCount]) {
      requestActionUpdate();
    }
    if (changes[Shared.STORAGE.seasonalDecorations]) {
      state.seasonalDecorations = changes[Shared.STORAGE.seasonalDecorations].newValue !== false;
      refreshBrandIcons();
    }
    if (changes[Shared.STORAGE.blocked]) {
      const nextBlocked = changes[Shared.STORAGE.blocked].newValue || [];
      if (!blockedListsEqual(state.blocked, nextBlocked)) {
        state.blocked = nextBlocked;
        rebuildBlockedLookup();
        clearBlockedShortFailedOpen();
      }
    }
    if (changes[Shared.STORAGE.enabled] || changes[Shared.STORAGE.blocked]) {
      if (!state.enabled || !state.blocked.some((entry) =>
        state.blockedShortSkipKey === `${currentShortsRouteIdentity()}|${entry.key}`)) {
        clearBlockedShortSkip();
      }
      requestActionUpdate();
    }
    if (changes[Shared.STORAGE.enabled] || changes[Shared.STORAGE.blocked] ||
        changes[Shared.STORAGE.hideComments] || changes[Shared.STORAGE.hideHomeShorts] ||
        changes[Shared.STORAGE.hideHomeAds] || changes[Shared.STORAGE.hideHomePromotions] ||
        changes[Shared.STORAGE.compactHomeGrid] || changes[Shared.STORAGE.compactHomeSize] ||
        changes[Shared.STORAGE.restoreLikedVideos] || changes[Shared.STORAGE.blockButtonPosition]) {
      scheduleStorageScan();
    }
  });

  window.addEventListener("focus", refreshBrandIcons);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshBrandIcons();
    if (document.visibilityState === "visible" && state.scanWhenVisible) {
      state.scanWhenVisible = false;
      scheduleScan();
    }
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || message.type !== "CF_GET_PAGE_CONTEXT") {
      return false;
    }
    const context = currentPageContext();
    sendResponse({
      ok: context.refs.length > 0,
      refs: context.refs,
      displayName: context.displayName,
      owners: context.owners,
      blocked: Boolean(matchingEntry(context.refs))
    });
    return false;
  });

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      const target = mutation.target instanceof Element
        ? mutation.target
        : mutation.target.parentElement;
      if (!target || isChannelFenceNode(target)) {
        continue;
      }

      if (mutation.attributeName === "hidden" || mutation.attributeName === "aria-hidden") {
        if (target.closest("ytd-masthead")) scheduleMutationElement(target);
        const selector = location.pathname === "/watch" ? PAGE_OWNER_SELECTOR : CHANNEL_PAGE_HEADER_SELECTOR;
        if (target.closest(selector) || target.querySelector(selector)) {
          state.mutationRouteDirty = true;
          scheduleMutationFlush();
        }
        continue;
      }
      if (mutation.attributeName === "content" && !target.matches(
        CHANNEL_ID_SELECTOR + ", meta[itemprop='videoId'], meta[property='og:url']"
      )) continue;

      if (isShortsRoute() && mutationTouchesShortsOwner(mutation)) {
        const renderer = shortsOwnerRendererForMutation(mutation);
        if (renderer) {
          state.shortsOwnerMutationVersions.set(
            renderer,
            shortsOwnerMutationVersion(renderer) + 1
          );
        }
      }

      if (mutation.type === "attributes") {
        if (isShortsRoute() && mutation.attributeName === "is-active" &&
          target.matches(SHORTS_RENDERER_SELECTOR)) {
          state.mutationRouteDirty = true;
        }
        scheduleMutationElement(target);
        continue;
      }

      const changedNodes = [...mutation.addedNodes, ...mutation.removedNodes]
        .filter((node) => !isChannelFenceNode(node));
      if (changedNodes.length === 0) {
        continue;
      }
      scheduleMutationElement(target);
      changedNodes.forEach((node) => {
        if (node instanceof Element) {
          scheduleMutationElement(node, true);
        }
      });
    }
  });
  observer.observe(document.documentElement, {
    attributeFilter: ["href", "aria-label", "title", "is-active", "is-dismissed", "hidden", "aria-hidden", "content"],
    attributes: true,
    childList: true,
    subtree: true
  });

  // YouTube can start playback after the blocked screen has already mounted.
  document.addEventListener("play", (event) => {
    if (event.target instanceof HTMLVideoElement && document.getElementById("cf-hard-block-overlay")) {
      event.target.pause();
    }
  }, true);
  document.addEventListener("pointerdown", rememberMenuContext, true);
  document.addEventListener("click", rememberMenuContext, true);

  document.addEventListener("yt-navigate-start", () => {
    state.navigationInProgress = true;
    dismissals.reset();
    clearBlockedShortScrollRecovery();
    state.pendingMenuContext = null;
    removeOverlay();
    markWatchPending();
  }, true);
  document.addEventListener("yt-navigate-finish", () => {
    state.navigationInProgress = false;
    scheduleScan();
  }, true);
  document.addEventListener("yt-page-data-updated", (event) => {
    if (event.target instanceof Element && event.target !== document.documentElement) {
      scheduleMutationElement(event.target);
      state.mutationRouteDirty = true;
      scheduleMutationFlush();
      return;
    }
    scheduleScan();
  }, true);
  window.addEventListener("popstate", scheduleScan, true);

  initializeState();
})();
