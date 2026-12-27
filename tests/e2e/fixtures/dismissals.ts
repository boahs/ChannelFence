import { creatorCard } from "./youtube-fixtures";

export const dismissalFeed = `<style>
  ytd-rich-grid-renderer { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
  ytd-rich-item-renderer { border-radius: 12px; text-align: center; }
  ytd-rich-item-renderer:where(#modern, #legacy) {
    display: flex; justify-content: center; align-items: flex-start;
    width: 220px; border: 0; padding: 0; color: black;
  }
  ytd-rich-grid-media:not([is-dismissed]) ytd-notification-multi-action-renderer,
  ytd-rich-grid-media[is-dismissed] #dismissible { display: none; }
  yt-lockup-view-model { margin: 0; padding: 0; border: 0; min-width: 0; width: 100%; }
  .ytDismissibleItemReplacedContent { position: relative; }
  .ytDismissibleItemAspectRatio16By9 { padding-top: 56.25%; }
  .ytDismissibleItemAspectRatioContainer { position: absolute; inset: 0; display: flex; }
  notification-multi-action-renderer, ytd-notification-multi-action-renderer {
    display: flex; flex: 1; flex-direction: column; justify-content: center;
    padding: 12px; gap: 10px; border: 1px solid #777; border-radius: 8px;
  }
  html[dark] :is(notification-multi-action-renderer, ytd-notification-multi-action-renderer) { color: #f1f1f1; }
  notification-multi-action-renderer p { margin: 0; line-height: 22px; }
  notification-multi-action-renderer button { min-height: 40px; border: 0; border-radius: 20px; }
</style>
<ytd-browse page-subtype="home"><ytd-rich-grid-renderer>
  <ytd-rich-item-renderer id="modern"><yt-lockup-view-model>
    <a href="/watch?v=modern">A recommendation</a>
    <yt-lockup-metadata-view-model>
      <yt-content-metadata-view-model>
        <div class="yt-content-metadata-view-model__metadata-row">
          <a href="/@rivers">River Films</a>
        </div>
      </yt-content-metadata-view-model>
      <div class="yt-lockup-metadata-view-model__menu-button"><button id="modern-menu">Acciones</button></div>
    </yt-lockup-metadata-view-model>
  </yt-lockup-view-model></ytd-rich-item-renderer>
  <ytd-rich-item-renderer id="legacy"><ytd-rich-grid-media>
    <div id="dismissible">
      <a href="/watch?v=legacy">Another recommendation</a>
      <ytd-channel-name><a href="/@coast">Coast Travel</a></ytd-channel-name>
      <ytd-menu-renderer><button id="legacy-menu">More</button></ytd-menu-renderer>
    </div>
    <ytd-notification-multi-action-renderer>
      <p>We won't recommend videos from this channel to you again</p>
      <button id="native-undo">Undo</button>
      <a href="https://support.google.com/youtube/">Learn more</a>
    </ytd-notification-multi-action-renderer>
  </ytd-rich-grid-media></ytd-rich-item-renderer>
  ${creatorCard({ id: "another-river", displayName: "River Films", handle: "@rivers" })}
  ${creatorCard({ id: "same-name", displayName: "River Films", handle: "@other" })}
</ytd-rich-grid-renderer></ytd-browse>`;

// The modern renderer replaces its byline. Older cards hide it and reuse
// the same native actions when the viewer dismisses a video a second time.
export function showDismissals() {
  document.getElementById("modern-menu")!.click();
  document.querySelector("#modern yt-lockup-view-model")!.innerHTML = `
    <div class="ytDismissibleItemReplacedContent">
      <div class="ytDismissibleItemAspectRatio16By9"></div>
      <div class="ytDismissibleItemAspectRatioContainer">
        <notification-multi-action-renderer>
          <p>Video eliminado</p>
          <button>Deshacer</button>
          <button id="feedback">Dinos por qué</button>
        </notification-multi-action-renderer>
      </div>
    </div>`;
  document.getElementById("legacy-menu")!.click();
  const media = document.querySelector("ytd-rich-grid-media")!;
  media.setAttribute("is-dismissed", "");
  document.getElementById("native-undo")!.onclick = () => media.removeAttribute("is-dismissed");
}

export function dismissalLayout() {
  const card = document.querySelector("#modern")!;
  const notice = card.querySelector("notification-multi-action-renderer")!.getBoundingClientRect();
  const feedback = card.querySelector("#feedback")!.getBoundingClientRect();
  const block = card.querySelector<HTMLButtonElement>(".cf-dismiss-block")!;
  const button = block.getBoundingClientRect();
  const name = block.querySelector("bdi")!;
  return {
    nativeWidth: notice.width,
    belowNativeActions: button.top > notice.bottom && feedback.bottom <= notice.bottom,
    singleLine: button.height <= 42 && block.scrollWidth <= block.clientWidth,
    creatorEllipsized: name.scrollWidth > name.clientWidth && getComputedStyle(name).textOverflow === "ellipsis",
    iconLoaded: block.querySelector("img")!.naturalWidth > 0
  };
}

export const longCreator = "LucyfursCookingAndReviewsWithAnExtremelyLongChannelName";

export const expectedDismissalLayout = {
  nativeWidth: 220, belowNativeActions: true, singleLine: true, creatorEllipsized: true, iconLoaded: true
};

export function recycleBeforeClick() {
  document.querySelector("#legacy #dismissible")!.insertAdjacentHTML("beforeend",
    '<a href="/watch?v=recycled-title">New title</a>');
  document.querySelector<HTMLButtonElement>("#legacy .cf-dismiss-block")!.click();
}

export const unsafeDismissals = `<ytd-browse page-subtype="home"><ytd-rich-grid-renderer>
  ${[
    '<ytd-ad-slot-renderer><ytd-channel-name><a href="/@ad">Sponsor</a></ytd-channel-name></ytd-ad-slot-renderer>',
    '<ytd-channel-name><a href="/@lead">Lead</a><a href="/@guest">Guest</a></ytd-channel-name>',
    '<yt-avatar-stack-view-model></yt-avatar-stack-view-model><ytd-channel-name><a href="/@lead">Lead</a></ytd-channel-name>',
    '<p>Featuring <a href="/@mention">Another creator</a></p>',
    '<ytd-channel-name>Only a display name</ytd-channel-name>',
    '<ytd-channel-name><a href="/@mixed">Mixed</a></ytd-channel-name><a href="/watch?v=another">Other video</a>',
    '<ytd-channel-name><a href="/@stale">Old byline</a></ytd-channel-name>',
    '<ytd-channel-name><a href="/@staleowner">Old owner</a></ytd-channel-name>',
    '<ytd-channel-name><a href="/@good">Solo</a></ytd-channel-name>'
  ].map((byline, i) => `<ytd-rich-item-renderer><ytd-rich-grid-media>
    <a href="/watch?v=video${i}">Video</a>${byline}
    <ytd-menu-renderer><button>Menu</button></ytd-menu-renderer>
  </ytd-rich-grid-media></ytd-rich-item-renderer>`).join("")}
</ytd-rich-grid-renderer></ytd-browse>`;

export function dismissMixedCards() {
  for (const media of document.querySelectorAll("ytd-rich-grid-media")) {
    media.querySelector<HTMLButtonElement>("ytd-menu-renderer button")!.click();
    if (media.querySelector("a[href='/@stale']")) {
      media.querySelector("a")!.href = "/watch?v=recycled";
    }
    media.querySelector("a[href='/@staleowner']")?.setAttribute("href", "/@new-owner");
    media.setAttribute("is-dismissed", "");
    media.insertAdjacentHTML("beforeend", `<ytd-notification-multi-action-renderer>
      <button>Undo</button><button>Tell us why</button>
    </ytd-notification-multi-action-renderer>`);
  }
}
