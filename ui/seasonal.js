(function initializeSeasonalIcons() {
  "use strict";

  const shared = globalThis.ChannelFenceShared;
  if (!shared || !globalThis.chrome?.storage?.local) {
    return;
  }

  let seasonalDecorations;
  let toolbarIconPath = "";

  function renderIcons() {
    for (const icon of document.querySelectorAll("[data-cf-brand-icon]")) {
      const url = chrome.runtime.getURL(shared.iconPath(Number(icon.dataset.cfBrandIcon), seasonalDecorations));
      if (icon.src !== url) {
        icon.src = url;
      }
    }
  }

  function refreshIcons() {
    if (seasonalDecorations === undefined) {
      return;
    }
    renderIcons();
    const path = shared.iconPath(16, seasonalDecorations);
    if (path !== toolbarIconPath) {
      toolbarIconPath = path;
      chrome.runtime.sendMessage({ type: "CF_SYNC_ICON" }).catch(() => {
        toolbarIconPath = "";
      });
    }
  }

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local" && changes[shared.STORAGE.seasonalDecorations]) {
      seasonalDecorations = changes[shared.STORAGE.seasonalDecorations].newValue !== false;
      renderIcons();
    }
  });

  window.addEventListener("focus", refreshIcons);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      refreshIcons();
    }
  });

  chrome.storage.local.get(shared.STORAGE.seasonalDecorations).then((values) => {
    if (seasonalDecorations === undefined) {
      seasonalDecorations = values[shared.STORAGE.seasonalDecorations] !== false;
    }
    refreshIcons();
  }).catch(() => {});
})();
