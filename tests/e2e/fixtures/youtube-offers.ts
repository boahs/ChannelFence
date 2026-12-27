import { creatorCard, promotedHomeCard, watchOwner } from "./youtube-fixtures";

export const surfaces = [
  { name: "Home", path: "/" },
  { name: "Watch Next", path: "/watch?v=fixture" }
];
export const offers = ["#premium", "#primetime", "#linked", "#compact", "#linkless", "#attached"];
export const unaffected = ["#words", "#foreign", "#outside", '[data-testid="sponsored"]', '[data-testid="video"]'];

const title = '<h3 class="ytLockupMetadataViewModelTitle">Try YouTube Premium free</h3>';
const byline = `<div class="ytLockupMetadataViewModelMetadata">
  <div class="ytContentMetadataViewModelMetadataRow">
    <span class="ytContentMetadataViewModelMetadataTextFirstPart" role="text">YouTube featured</span>
  </div>
</div>`;
const video = creatorCard({
  id: "video", tag: "yt-lockup-view-model", title: "Try YouTube Premium free",
  displayName: "Video Reviews", handle: "@reviews"
}).replace("</h3>", '</h3><a href="/premium?from=description">Premium</a><ytd-premium-promo-renderer id="attached">Trial</ytd-premium-promo-renderer>');

const cards = `<ytd-premium-promo-renderer id="premium">Premium offer</ytd-premium-promo-renderer>
  <ytd-primetime-promo-renderer id="primetime">Primetime offer</ytd-primetime-promo-renderer>
  <yt-lockup-view-model id="linked">
    <a href="/premium?from=feed">Prueba gratis</a>${byline}
  </yt-lockup-view-model>
  <ytd-compact-video-renderer id="compact">
    <a href="https://www.youtube.com/primetime">Browse channels</a>
  </ytd-compact-video-renderer>
  <yt-lockup-view-model id="linkless">
    ${title}${byline}
    <button-view-model><button>Try it free</button></button-view-model>
    <button id="offer-menu" aria-label="More actions">More</button>
  </yt-lockup-view-model>
  <yt-lockup-view-model id="words">${title}${byline}
    <div class="ytLockupMetadataViewModelMenuButton"><button-view-model><button>More</button></button-view-model></div>
  </yt-lockup-view-model>
  <yt-lockup-view-model id="foreign"><a href="https://example.org/premium">Premium</a></yt-lockup-view-model>
  ${video}${promotedHomeCard("Fixture advertiser", "sponsored")}`;

// YouTube can retain the previous route's recommendations during navigation.
const outside = '<yt-lockup-view-model id="outside"><a href="/premium">Other surface</a></yt-lockup-view-model>';
export function offerPage(path: string) {
  return `<style>
    ytd-compact-video-renderer, ytd-primetime-promo-renderer, ytd-premium-promo-renderer {
      display: block; padding: 10px;
    }
    h3 { margin: 4px 0; }
  </style>
  <ytd-browse page-subtype="home"><ytd-rich-grid-renderer>
    ${path === "/" ? cards : outside}
  </ytd-rich-grid-renderer></ytd-browse>
  ${path === "/" ? "" : watchOwner("Watch Owner", "@watchowner")}
  <div id="related">${path === "/" ? outside : cards}</div>`;
}

export function recycleOffer() {
  document.querySelector("#linked")!.innerHTML = `
    <a href="/watch?v=normal">Regular video</a>
    <ytd-channel-name><a href="/@regular">Regular channel</a></ytd-channel-name>`;
}

export const loneNudge = `<ytd-browse page-subtype="home"><ytd-rich-grid-renderer><div id="contents">
  <ytd-rich-section-renderer><div id="content">
    <ytd-feed-nudge-renderer>Turn on watch history to see recommendations</ytd-feed-nudge-renderer>
  </div></ytd-rich-section-renderer>
</div></ytd-rich-grid-renderer></ytd-browse>`;

export function addSiblingSection() {
  document.querySelector("#contents")!.insertAdjacentHTML("beforeend",
    '<ytd-rich-section-renderer id="sibling">Recommendations</ytd-rich-section-renderer>');
}
