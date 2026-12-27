(function () {
  "use strict";

  const I18n = globalThis.ChannelFenceI18n;
  const SECTION = "ytd-guide-collapsible-section-entry-renderer, ytd-guide-section-renderer";
  const SHORTCUT = "a.cf-liked-videos";

  function playlistId(url) {
    return (url.pathname === "/playlist" || url.pathname === "/playlist/")
      ? new URLSearchParams(url.search).get("list") : null;
  }

  function watchLaterEntry() {
    const account = document.querySelector("ytd-masthead #avatar-btn");
    if (!account || account.closest("[hidden], [aria-hidden='true']")) return null;

    const guides = document.querySelectorAll("ytd-guide-renderer");
    if (guides.length !== 1) return null;

    // Some versions of the You section use a disclosure instead of a heading link.
    // Identify its entries by destination, independently of the page language.
    const personalSections = new Set();
    let watchLater = null;
    for (const link of guides[0].querySelectorAll("a[href]:not(.cf-liked-videos)")) {
      const playlist = playlistId(link);
      // Even a collapsed native shortcut belongs to YouTube. Never duplicate it.
      if (playlist === "LL" && ["www.youtube.com", "youtube.com", "m.youtube.com"].includes(link.hostname)) {
        return null;
      }
      if (link.origin !== location.origin) continue;

      const entry = link.parentElement;
      if (!entry.matches("ytd-guide-entry-renderer")) continue;
      if (playlist === "WL") {
        if (watchLater) return null;
        watchLater = entry;
      } else if (["/feed/history", "/feed/you", "/feed/library"].includes(link.pathname)) {
        personalSections.add(entry.closest(SECTION));
      }
    }
    const section = watchLater?.closest(SECTION);
    return section && personalSections.has(section) ? watchLater : null;
  }

  function createShortcut() {
    const link = document.createElement("a");
    link.className = "cf-liked-videos";
    link.href = "/playlist?list=LL";
    link.addEventListener("pointermove", (event) => {
      link.style.setProperty("--cf-hover-x", event.offsetX + "px");
    });

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.6");
    path.setAttribute("stroke-linejoin", "round");
    path.setAttribute("d", "M7 10H3v11h4V10l5-7a2 2 0 0 1 2 2l-1 4h6a2 2 0 0 1 2 2.5l-2 8a2 2 0 0 1-2 1.5H7");
    svg.append(path);
    link.append(svg, document.createElement("span"));
    return link;
  }

  function sync(enabled) {
    if (location.hostname !== "www.youtube.com") return;
    const target = enabled && watchLaterEntry();
    const [existing, ...duplicates] = document.querySelectorAll(SHORTCUT);
    duplicates.forEach((link) => link.remove());
    if (!target) {
      existing?.remove();
      return;
    }

    const link = existing || createShortcut();
    const label = link.querySelector("span");
    if (label.lang !== I18n.get("languageCode")) {
      label.lang = I18n.get("languageCode");
      label.dir = I18n.direction;
      label.textContent = I18n.get("contentLikedVideos");
      link.title = label.textContent;
    }
    if (playlistId(location) === "LL") {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
    if (target.nextElementSibling !== link) target.after(link);
  }

  globalThis.ChannelFenceLikedVideos = { sync };
}());
