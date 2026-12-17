import {
  collaborationLayouts, collaborationLocales, localizedCollaboration
} from "./localized-collaboration";
import { rightRailLockup } from "./youtube-fixtures";

export const koreanCollaborationLocale = collaborationLocales.find((locale) => locale.catalogCode === "ko")!;
export const koreanCollaborationNames = ["요리와 여행 및 일상", "과학과 기술 및 음악"] as const;
export const replacementKoreanGuest = "영화와 문화";

export const koreanCollaborationLanguages = [
  { pageLanguage: "ko-KR", locale: koreanCollaborationLocale, uiLanguage: "ko" },
  { pageLanguage: "ko-KR", locale: koreanCollaborationLocale, uiLanguage: "en" },
  { pageLanguage: "en", locale: collaborationLocales.find((locale) => locale.catalogCode === "en")!, uiLanguage: "ko" }
] as const;

export function koreanCollaborationFeed(locale = koreanCollaborationLocale): string {
  // Reuse the captured native field/badge boundaries. The Hangul names are
  // stress-test inputs, not additional claims about observed YouTube labels.
  return collaborationLayouts.map((layout) => localizedCollaboration(layout, locale, koreanCollaborationNames)).join("") +
    rightRailLockup({ id: "solo-lead", displayName: koreanCollaborationNames[0] }) +
    rightRailLockup({ id: "solo-guest", displayName: koreanCollaborationNames[1] }) +
    rightRailLockup({ id: "partial-name", displayName: "과학과 기술" });
}

export function ambiguousKoreanCollaborations(): string {
  // These deliberately ambiguous mutations test safe handling. Only "및 "
  // is evidenced as a native Korean collaboration connector in the saved
  // live run; 와/과 and absent spaces are not presented as observed formats.
  const labels = [
    "요리와여행", "과학과기술", "요리및여행",
    `${koreanCollaborationNames[0]} 및 ${koreanCollaborationNames[1]}`
  ];
  const unknown = labels.map((label, index) => `<ytd-video-renderer data-testid="ambiguous-${index}">
    <a id="video-title" href="/watch?v=ambiguous-${index}">Ambiguous byline fixture</a>
    <yt-avatar-stack-view-model></yt-avatar-stack-view-model>
    <div id="attributed-channel-name"><yt-text-view-model><span role="text">${label}</span></yt-text-view-model></div>
  </ytd-video-renderer>`).join("");
  const partialBadge = localizedCollaboration("legacy-search", koreanCollaborationLocale, koreanCollaborationNames)
    .replace('<span class="ytIconWrapperHost ytAttributedStringImageElement" role="img" aria-hidden="true"><span class="yt-icon-shape"></span></span>', "");
  return unknown + partialBadge;
}
