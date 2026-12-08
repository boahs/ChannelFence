(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const brand = header?.querySelector(".brand");
  const wordmark = brand?.querySelector(":scope > span");
  const footer = document.querySelector("footer");
  const icons = Array.from(document.querySelectorAll(".site-header .brand img, .final-cta > img"))
    .map(image => ({ image, regular: image.getAttribute("src") }));
  const originalDescription = brand?.getAttribute("aria-describedby");
  let christmas;

  function refreshSeason() {
    const december = new Date().getMonth() === 11;
    if (december === christmas) return;
    christmas = december;
    document.documentElement.classList.toggle("site-christmas", december);

    for (const { image, regular } of icons) {
      const source = december
        ? regular.replace(/channelfence-(\d+)\.png$/, "channelfence-christmas-$1.png")
        : regular;
      if (image.getAttribute("src") !== source) image.setAttribute("src", source);
    }

    if (december) {
      if (wordmark) {
        wordmark.classList.add("seasonal-wordmark");
        const snow = document.createElement("span");
        snow.className = "brand-snow";
        snow.setAttribute("aria-hidden", "true");
        for (let flake = 0; flake < 6; flake++) snow.append(document.createElement("i"));
        wordmark.append(snow);
      }
      if (brand) {
        const note = document.createElement("span");
        note.className = "brand-seasonal-note";
        note.id = "seasonal-brand-note";
        note.setAttribute("role", "tooltip");
        note.textContent = "some channels belong on the naughty list.";
        brand.append(note);
        brand.setAttribute("aria-describedby", [originalDescription, note.id].filter(Boolean).join(" "));
      }
      if (footer) {
        const lights = document.createElement("div");
        lights.className = "seasonal-lights";
        lights.setAttribute("aria-hidden", "true");
        for (let bulb = 0; bulb < 24; bulb++) lights.append(document.createElement("span"));
        footer.prepend(lights);
      }
    } else {
      wordmark?.querySelector(".brand-snow")?.remove();
      wordmark?.classList.remove("seasonal-wordmark");
      brand?.querySelector(".brand-seasonal-note")?.remove();
      footer?.querySelector(".seasonal-lights")?.remove();
      brand?.classList.remove("seasonal-note-dismissed", "seasonal-note-open");
      if (originalDescription) brand?.setAttribute("aria-describedby", originalDescription);
      else brand?.removeAttribute("aria-describedby");
    }
  }

  // Keep the hover/focus message dismissible without changing the home link.
  document.addEventListener("keydown", event => {
    if (christmas && event.key === "Escape") brand?.classList.add("seasonal-note-dismissed");
  });
  brand?.addEventListener("pointerenter", () => {
    if (!christmas) return;
    brand.classList.remove("seasonal-note-dismissed");
    brand.classList.add("seasonal-note-open");
  });
  header?.addEventListener("pointerleave", () => brand?.classList.remove("seasonal-note-open"));
  brand?.addEventListener("focus", () => brand.classList.remove("seasonal-note-dismissed"));

  // Recheck after a return visit or tab switch, without a background timer.
  window.addEventListener("pageshow", refreshSeason);
  window.addEventListener("focus", refreshSeason);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshSeason();
  });
  refreshSeason();
})();
