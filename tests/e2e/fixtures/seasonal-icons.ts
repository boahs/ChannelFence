// Only the document's calendar month is fixed. Real timers and elapsed time
// remain untouched, including the extension's asynchronous storage updates.
export function setCalendarMonth({ month, event = "focus" }: {
  month: number;
  event?: "focus" | "visibilitychange";
}): void {
  Date.prototype.getMonth = () => month;
  (event === "focus" ? window : document).dispatchEvent(new Event(event));
}

// Exercise the real browser API; DOM logo checks do not cover toolbar loading.
export async function exerciseToolbarIcons(eventPage = false) {
  type Background = {
    Date: DateConstructor;
    updateSeasonalIcon(): Promise<void>;
    chrome: {
      action: { setIcon(details: { path: Record<string, string> }): Promise<void> };
      storage: { local: { set(values: Record<string, boolean>): Promise<void> } };
      runtime: { getBackgroundPage(): Promise<Background> };
    };
  };
  const current = globalThis as unknown as Background;
  const background = eventPage ? await current.chrome.runtime.getBackgroundPage() : current;
  await background.updateSeasonalIcon();
  const action = background.chrome.action;
  const originalSetIcon = action.setIcon;
  const originalMonth = background.Date.prototype.getMonth;
  const loaded: { paths?: Record<string, string> } = {};
  action.setIcon = async (details) => {
    await originalSetIcon.call(action, details);
    loaded.paths = { ...details.path };
  };
  const results = [];
  try {
    // Start from Christmas artwork so opt-out changes the icon in every month.
    background.Date.prototype.getMonth = () => 11;
    await background.chrome.storage.local.set({ cfSeasonalDecorations: true });
    await background.updateSeasonalIcon();
    for (const state of [
      { month: 11, enabled: false },
      { month: 11, enabled: true },
      { month: 0, enabled: true },
      { month: 11, enabled: true }
    ]) {
      loaded.paths = undefined;
      background.Date.prototype.getMonth = () => state.month;
      await background.chrome.storage.local.set({ cfSeasonalDecorations: state.enabled });
      await background.updateSeasonalIcon();
      results.push({ ...state, paths: loaded.paths });
    }
  } finally {
    action.setIcon = originalSetIcon;
    background.Date.prototype.getMonth = originalMonth;
  }
  return results;
}

export function readBrandArtwork() {
  return Array.from(document.querySelectorAll<HTMLImageElement>("[data-cf-brand-icon]")).map((image) => {
    const size = Number(image.dataset.cfBrandIcon);
    const bounds = image.getBoundingClientRect();
    return {
      asset: new URL(image.src).pathname.split("/").pop(),
      loaded: image.complete && image.naturalWidth === size && image.naturalHeight === size,
      visible: bounds.width > 0 && bounds.height > 0 && getComputedStyle(image).visibility !== "hidden"
    };
  });
}

export function readBrandDimensions() {
  return Array.from(document.querySelectorAll<HTMLImageElement>("[data-cf-brand-icon]")).map((image) => {
    const bounds = image.getBoundingClientRect();
    const control = image.closest("button")?.getBoundingClientRect();
    return {
      width: bounds.width, height: bounds.height,
      controlWidth: control?.width ?? null, controlHeight: control?.height ?? null
    };
  });
}
