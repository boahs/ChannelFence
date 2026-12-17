import { commentLayoutFixture } from "./comment-layout";
import { homeMetadataFixture } from "./home-metadata-layout";
import { creatorCard } from "./youtube-fixtures";

// Keep the captured native markup and shared geometry checks. Only the text
// changes, including Hangul's different glyph widths and localized statistics.
export function koreanHomeMetadata(): string {
  return homeMetadataFixture()
    .replace("A Creator With A Long Channel Name", "매일맛있는집밥을만드는아주긴이름의요리채널 🍲")
    .replace("60 Minutes Australia", "한국여행이야기 Korea Travel ✈️")
    .replace("Lawyer With A Long Channel Name", "서울에서살아가는우리들의아주긴이야기")
    .replace("A Live Creator", "실시간게임방송 🎮 Live")
    .replace("and ", "및 ")
    .replace("8.1M", "조회수 810만회")
    .replace("1.3M", "조회수 130만회")
    .replace("3 weeks ago", "3주 전")
    .replace("2 days ago", "2일 전")
    .replace("47K watching", "4.7만명 시청 중")
    .replaceAll("A Home video with readable metadata", "긴 채널 이름과 조회수, 업로드 날짜가 있는 영상")
    .replaceAll('aria-label="Verified"', 'aria-label="인증됨"');
}

export function koreanComments(): string {
  return commentLayoutFixture("ltr")
    .replaceAll(">2 days ago<", ">2주 전 (수정됨)<")
    .replaceAll("@a_creator_with_a_very_long_comment_author_name_that_needs_truncation", "@한글과영어가함께있는아주긴댓글작성자이름 Korean 🐈")
    .replaceAll("@a_channel_owner_with_a_very_long_highlighted_reply_name", "@아주긴이름을가진이영상의채널주인입니다 🎬")
    .replaceAll(">@regular<", ">@한국시청자<")
    .replaceAll(">@parent<", ">@댓글작성자<")
    .replaceAll(">@reply<", ">@답글작성자<")
    .replaceAll(">@ownerreply<", ">@영상제작자<")
    .replaceAll('aria-label="Verified"', 'aria-label="인증됨"');
}

export const koreanManualHandle = "@한국요리채널_2026";
export const koreanManualName = "한국 요리 채널 🍲";
export const koreanManualUrl = `https://www.youtube.com/@${encodeURIComponent(koreanManualHandle.slice(1))}/videos?view=0&sort=dd`;

export function koreanManualFeed(): string {
  return creatorCard({ id: "manual-target", handle: koreanManualHandle, displayName: koreanManualName }) +
    creatorCard({ id: "same-name-other-channel", handle: "@한국요리채널_다른사람", displayName: koreanManualName });
}
