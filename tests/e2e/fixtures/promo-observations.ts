// Record candidates for manual review. A video title alone cannot identify an offer.
export function promoObservations() {
  const selector = "yt-lockup-view-model, ytd-compact-video-renderer, ytd-video-renderer, " +
    "ytd-rich-item-renderer, ytd-primetime-promo-renderer, ytd-ad-slot-renderer";
  return [...document.querySelectorAll<HTMLElement>(selector)].flatMap(card => {
    if (!card.checkVisibility({ checkVisibilityCSS: true }) || card.querySelector(selector)) return [];
    const text = card.innerText;
    if (!/YouTube featured|Try YouTube Premium|month free/i.test(text) &&
        !card.querySelector('a[href*="/premium"], a[href*="/paid_memberships"]')) return [];
    return [{
      tag: card.localName, parent: card.parentElement?.localName, text: text.slice(0, 250),
      controls: card.querySelectorAll(".cf-block-button").length,
      creatorLink: !!card.querySelector('a[href^="/@"], a[href^="/channel/"]')
    }];
  });
}
