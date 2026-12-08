// Only the document's calendar month is fixed. Real timers and elapsed time
// remain untouched, including the extension's asynchronous storage updates.
export function setCalendarMonth({ month, event = "focus" }: {
  month: number;
  event?: "focus" | "visibilitychange";
}): void {
  Date.prototype.getMonth = () => month;
  (event === "focus" ? window : document).dispatchEvent(new Event(event));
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
