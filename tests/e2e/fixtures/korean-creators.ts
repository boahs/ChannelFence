import { rightRailLockup } from "./youtube-fixtures";

export const koreanMovieCreator = "한국영화";
export const koreanMovieScenarios = [
  { pageLanguage: "en", uiLanguage: "en" },
  { pageLanguage: "en", uiLanguage: "ko" },
  { pageLanguage: "ko", uiLanguage: "en" },
  { pageLanguage: "ko", uiLanguage: "ko" }
] as const;

export function koreanMovieRecommendations(pageLanguage: string): string {
  // Combine the established movie-lockup fixture with YouTube's captured
  // Korean avatar-label template. This combination is a synthetic edge case,
  // not a claim that these particular movies were observed on live YouTube.
  return [
    { id: "movie-one", displayName: koreanMovieCreator, metadataText: "Music 2024" },
    { id: "movie-two", displayName: koreanMovieCreator, metadataText: "Drama 2023" },
    { id: "other-movie", displayName: "다른영화채널", metadataText: "Music 2024" }
  ].map((card) => rightRailLockup({
    ...card,
    avatarLabel: pageLanguage === "ko" ? `${card.displayName} 채널로 이동` : `Go to channel ${card.displayName}`
  })).join("");
}
