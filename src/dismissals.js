"use strict";

globalThis.ChannelFenceDismissals = function createDismissals({
  state, blockCreator, matchingEntry, isPromotedContentRoot, isCollaboration,
  ownerContextsFromElement, ownerSelector
}) {
  const I18n = globalThis.ChannelFenceI18n;
  const homeCard = "ytd-browse[page-subtype='home'] ytd-rich-grid-renderer ytd-rich-item-renderer";
  const videoLink = "a[href^='/watch?'], a[href^='https://www.youtube.com/watch?']";
  let cards = new WeakMap();

  function confirmation(card) {
    if (!card.hasAttribute("is-dismissed") &&
        !card.querySelector(".ytDismissibleItemReplacedContent, ytd-rich-grid-media[is-dismissed]")) {
      return null;
    }
    return card.querySelector("notification-multi-action-renderer, ytd-notification-multi-action-renderer");
  }

  function sameVideo(links) {
    const ids = links.map((link) => new URL(link.href).searchParams.get("v"));
    return ids[0] && ids.every((id) => id === ids[0]);
  }

  function active() {
    return state.enabled && !state.navigationInProgress && location.pathname === "/";
  }

  // Modern lockups replace the entire byline. Keep the uploader from this
  // menu's own card, never the last menu opened elsewhere on the page.
  function remember(root) {
    const card = root?.closest(homeCard);
    if (!active() || !card || confirmation(card)) {
      return;
    }
    cards.delete(card);
    if (isPromotedContentRoot(card) || isCollaboration(card)) {
      return;
    }
    const videos = [...card.querySelectorAll(videoLink)];
    if (!sameVideo(videos)) {
      return;
    }
    const video = videos[0];
    const owners = ownerContextsFromElement(card);
    const owner = owners[0];
    if (owners.length !== 1 || !owner.anchor?.matches(ownerSelector) ||
        !owner.anchor.getClientRects().length || owner.refs[0].type === "name") {
      return;
    }
    cards.set(card, { owner, video, videoUrl: video.href, ownerUrl: owner.anchor.href });
  }

  function stillMatches(card, context, notice) {
    const { owner, video, videoUrl, ownerUrl } = context;
    if ((context.notice && context.notice !== notice) ||
        video.href !== videoUrl || owner.anchor.href !== ownerUrl ||
        isPromotedContentRoot(card) || isCollaboration(card)) {
      return false;
    }
    // A replacement can have no identity left. A partially recycled card,
    // or one whose original video or byline changed, is never a safe match.
    const current = [...card.querySelectorAll(videoLink)];
    if (!current.length) {
      return Boolean(notice && !card.querySelector(ownerSelector));
    }
    const owners = ownerContextsFromElement(card);
    return current[0] === video && sameVideo(current) && card.contains(owner.anchor) &&
      owners.length === 1 && owners[0].refs[0].key === owner.refs[0].key;
  }

  function process(item) {
    if (!active()) {
      return false;
    }
    const card = item.closest(homeCard);
    if (!card) {
      return false;
    }
    const notice = confirmation(card);
    if (notice) {
      // Older layouts retain the blocked byline behind YouTube's Undo UI.
      // Both the wrapper and its inner lockup normally apply block filtering.
      item.classList.remove("cf-hidden-by-channelfence");
    }
    const context = cards.get(card);
    if (item !== card || !context) {
      return Boolean(notice);
    }
    if (!stillMatches(card, context, notice)) {
      cards.delete(card);
      context.button?.remove();
      return Boolean(notice);
    }
    if (!notice) {
      return false;
    }
    context.notice = notice;
    const { owner } = context;
    if (matchingEntry(owner.refs) || !notice.querySelector("button, [role='button']")) {
      context.button?.remove();
      return true;
    }

    if (!context.button) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "cf-dismiss-block";
      const icon = document.createElement("img");
      icon.alt = "";
      icon.src = chrome.runtime.getURL(globalThis.ChannelFenceShared.iconPath(48, state.seasonalDecorations));
      button.append(icon);
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (active() && button.isConnected && button.closest(homeCard) === card &&
            cards.get(card) === context && !matchingEntry(owner.refs) &&
            stillMatches(card, context, confirmation(card))) {
          blockCreator(owner.refs, owner.displayName);
        }
      });
      context.button = button;
    }
    const button = context.button;
    if (button.lang !== I18n.get("languageCode")) {
      button.dir = I18n.direction;
      button.lang = I18n.get("languageCode");
      button.title = I18n.get("contentBlockWithBrand", owner.displayName);
      button.setAttribute("aria-label", button.title);
      // Truncate just the creator, even in languages that put the verb last.
      const [before, after] = I18n.get("contentBlockNamed", "\uFFFC").split("\uFFFC");
      const name = document.createElement("bdi");
      name.textContent = owner.displayName;
      button.replaceChildren(button.firstElementChild, before, name, after);
    }
    if (!card.contains(button)) {
      // Keep our action outside YouTube's replaceable notice.
      card.append(button);
    }
    return true;
  }

  function reset() {
    cards = new WeakMap();
    document.querySelectorAll(".cf-dismiss-block").forEach((button) => button.remove());
  }

  return { remember, process, reset };
};
