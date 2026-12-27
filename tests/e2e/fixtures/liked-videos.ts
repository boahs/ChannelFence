export const shortcut = "a.cf-liked-videos";
export const masthead = '<ytd-masthead><button id="avatar-btn">Account</button></ytd-masthead>';

const watchLater = `<ytd-guide-entry-renderer id="watch-later" brand-style hover-grow>
  <a href="/playlist?list=WL">
    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/></svg>
    Watch later
  </a>
</ytd-guide-entry-renderer>`;

export const guide = `<ytd-guide-renderer><ytd-guide-section-renderer>
  <ytd-guide-collapsible-section-entry-renderer>
    <h3>You</h3>
    <div id="section-items">
      <ytd-guide-entry-renderer id="history"><a href="/feed/history">
        <svg viewBox="0 0 24 24"><path d="M3 4v6h6M3 10a9 9 0 1 1 1 7M12 6v6l4 3"/></svg>
        History
      </a></ytd-guide-entry-renderer>
      <ytd-guide-entry-renderer><a href="/feed/playlists">
        <svg viewBox="0 0 24 24"><path d="M3 5h17M3 10h11M3 15h8M15 13v8l6-4Z"/></svg>
        Playlists
      </a></ytd-guide-entry-renderer>
      ${watchLater}
    </div>
  </ytd-guide-collapsible-section-entry-renderer>
</ytd-guide-section-renderer></ytd-guide-renderer>`;

export const signedInGuide = `<style>
  ytd-masthead { display: block; margin-bottom: 12px; }
  ytd-guide-renderer { display: block; width: 216px; padding: 12px; border: 1px solid #ddd; border-radius: 14px; }
  ytd-guide-renderer h3 { margin: 0; padding: 8px 12px; }
  ytd-guide-entry-renderer { border: 0; margin: 0; padding: 0; }
  /* YouTube themes the native links separately from the black guide container. */
  #section-items { color: #000; }
  ytd-guide-entry-renderer a {
    display: flex; align-items: center; gap: 24px; padding-inline: 12px;
    min-height: 40px; color: var(--yt-sys-color-baseline--text-primary, #0f0f0f); text-decoration: none;
  }
  html[dark] ytd-guide-entry-renderer a { color: var(--yt-sys-color-baseline--text-primary, #f1f1f1); }
  ytd-guide-entry-renderer svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 1.6; }
</style>${masthead}${guide}`;

export const guideThemes = [
  { dark: true, primary: "#fafafa", color: "rgb(250, 250, 250)" },
  { dark: false, primary: "", color: "rgb(15, 15, 15)" },
  { dark: true, primary: "", color: "rgb(241, 241, 241)" }
];

export function setGuideTheme({ dark, primary }: typeof guideThemes[number]) {
  document.documentElement.toggleAttribute("dark", dark);
  document.documentElement.style.setProperty("--yt-sys-color-baseline--text-primary", primary);
}

export const nativeLikedVideos = `<div id="more" hidden>
  <ytd-guide-entry-renderer><a href="https://www.youtube.com/playlist?view=1&amp;list=LL">
    Native likes
  </a></ytd-guide-entry-renderer>
</div>`;

export const otherSurfaces = `<ytd-menu-popup-renderer>
  <a href="/playlist?list=LL">Saved link</a>
</ytd-menu-popup-renderer>
<ytd-mini-guide-renderer>${watchLater.replace("watch-later", "mini-entry")}</ytd-mini-guide-renderer>`;
