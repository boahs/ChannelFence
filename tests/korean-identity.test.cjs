"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const sandbox = { URL };
sandbox.globalThis = sandbox;
vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, "..", "src", "shared.js"), "utf8"),
  sandbox,
  { filename: "shared.js" }
);
const Shared = sandbox.ChannelFenceShared;
const blockedAt = "2026-12-17T12:00:00.000Z";

// Synthetic identities exercise the shipped matching code, not captured YouTube DOM.
test("Korean handles survive manual entry, URL encoding and channel tabs", () => {
  for (const handle of ["한국채널", "한글_채널-123", "KPOP한국.TV", "가나다라마바사아자차"]) {
    const expected = `handle:@${handle.toLowerCase()}`;
    for (const input of [
      handle,
      `@${handle}`,
      `  @${handle}  `,
      `youtube.com/@${handle}/videos`,
      `https://www.youtube.com/@${encodeURIComponent(handle)}/shorts?hl=ko&gl=KR`,
      `https://m.youtube.com/@${encodeURIComponent(handle)}/featured`
    ]) {
      assert.equal(Shared.normalizeManualChannelInput(input)?.key, expected, input);
    }
    assert.equal(
      Shared.normalizeChannelRef(`/@${encodeURIComponent(handle)}/streams`)?.key,
      expected
    );
  }
});

test("Korean channel aliases retain stable channel IDs and legacy URLs", () => {
  const entry = Shared.createBlockedEntry([
    Shared.normalizeChannelRef("/@한국채널"),
    Shared.normalizeChannelRef("/channel/UC_KoreanCaseSensitive"),
    Shared.normalizeChannelRef("/c/한국채널"),
    Shared.normalizeChannelRef("/user/한국채널")
  ], "한국 채널 공식", blockedAt);
  assert.equal(entry.key, "channel:UC_KoreanCaseSensitive");
  assert.equal(entry.displayName, "한국채널");
  const lookup = Shared.createBlockedLookup([entry]);
  for (const input of [
    "/@한국채널",
    "/channel/UC_KoreanCaseSensitive",
    `/c/${encodeURIComponent("한국채널")}`,
    `/user/${encodeURIComponent("한국채널")}`
  ]) {
    assert.equal(
      Shared.findMatchingEntryInLookup(lookup, [Shared.normalizeChannelRef(input)])?.key,
      entry.key,
      input
    );
  }
});

test("Korean JSON backups preserve handles, names, aliases and selected Shorts", () => {
  const entry = Shared.createBlockedEntry([
    Shared.normalizeChannelRef("/@한글채널"),
    Shared.normalizeChannelRef("/channel/UC_KoreanBackup")
  ], "한글 채널: 게임과 음악 🎵", blockedAt, ["/shorts/Korean_123"]);
  const exported = {
    product: "ChannelFence",
    formatVersion: 1,
    exportedAt: blockedAt,
    blockedChannels: [entry]
  };
  // Match the settings export's JSON and import's UTF-8 file text path.
  const imported = JSON.parse(Buffer.from(JSON.stringify(exported), "utf8").toString("utf8"));
  const clean = Shared.sanitizeBlockedEntries(imported.blockedChannels);
  const merged = Shared.mergeBlockedEntries([], clean);
  assert.equal(merged.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify({ ...merged[0], aliases: [...merged[0].aliases].sort() })),
    JSON.parse(JSON.stringify({ ...entry, aliases: [...entry.aliases].sort() })));
  const lookup = Shared.createBlockedLookup(merged);
  assert.equal(
    Shared.findMatchingEntryInLookup(lookup, [], ["한글 채널: 게임과 음악 🎵"])?.key,
    entry.key
  );
  assert.equal(lookup.byShortPath.get("/shorts/Korean_123")?.key, entry.key);
});

test("reimporting a Korean backup merges aliases without duplicating or dropping another creator", () => {
  const first = Shared.createBlockedEntry([
    Shared.normalizeChannelRef("/@첫번째채널")
  ], "첫번째 채널", blockedAt);
  const second = Shared.createBlockedEntry([
    Shared.normalizeChannelRef("/@두번째채널")
  ], "두번째 채널", blockedAt);
  const withChannelId = Shared.createBlockedEntry([
    Shared.normalizeChannelRef("/@첫번째채널"),
    Shared.normalizeChannelRef("/channel/UC_FirstKorean")
  ], "첫번째 채널", blockedAt);
  const merged = Shared.mergeBlockedEntries([first, second], [withChannelId]);
  assert.equal(merged.length, 2);
  assert.equal(Shared.findMatchingEntry(merged, [Shared.normalizeChannelRef("/@첫번째채널")])?.key,
    "channel:UC_FirstKorean");
  assert.equal(Shared.findMatchingEntry(merged, [Shared.normalizeChannelRef("/@두번째채널")])?.key,
    "handle:@두번째채널");
  const unblocked = Shared.removeEntriesMatchingRefs(merged, [
    Shared.normalizeChannelRef(`/@${encodeURIComponent("첫번째채널")}`)
  ]);
  assert.equal(unblocked.length, 1);
  assert.equal(unblocked[0].key, second.key);
});

test("duplicate Korean display names cannot override distinct stable creator identities", () => {
  const entry = Shared.createBlockedEntry([
    Shared.normalizeChannelRef("/@한국채널_원본")
  ], "한국 채널", blockedAt);
  const lookup = Shared.createBlockedLookup([entry]);
  assert.equal(Shared.findMatchingEntryInLookup(lookup, [
    Shared.normalizeChannelRef("/@한국채널_다른사람")
  ], ["한국 채널"]), null);
  assert.equal(Shared.findMatchingEntryInLookup(lookup, [], ["한국 채널"])?.key, entry.key);
});

test("Hangul composition and harmless spacing do not break linkless name matches", () => {
  const entry = Shared.createBlockedEntry([
    Shared.normalizeChannelRef("/@한국채널")
  ], "한글 채널", blockedAt);
  const lookup = Shared.createBlockedLookup([entry]);
  for (const name of ["한글 채널", "한글 채널".normalize("NFD"), "한글\u00a0채널", "한글\u200b 채널"]) {
    assert.equal(Shared.findMatchingEntryInLookup(lookup, [], [name])?.key, entry.key, name);
  }
  assert.equal(Shared.findMatchingEntryInLookup(lookup, [], ["한글채널2"]), null);
});

test("Korean creator names containing numbers are not mistaken for duration badges", () => {
  for (const name of ["1분요리", "24시간게임", "오전 8:41", "2026 한국 뉴스", "100만뷰 연구소"]) {
    assert.equal(Shared.cleanCreatorDisplayName(name), name);
    assert.equal(Shared.normalizeCreatorNameRef(name)?.key, `name:${name}`);
  }
  assert.equal(Shared.normalizeCreatorNameRef("1:40:36"), null);
});

test("malformed percent escapes in a Korean-looking URL do not crash matching or imports", () => {
  for (const suffix of ["%", "%E0%A4%A", "%FF", "%EA%ZZ"]) {
    assert.doesNotThrow(() => {
      const ref = Shared.normalizeChannelRef(`/@한국${suffix}`);
      const entry = Shared.createBlockedEntry([ref], "한국 채널", blockedAt);
      const imported = Shared.sanitizeBlockedEntries(JSON.parse(JSON.stringify([entry])));
      assert.equal(imported.length, 1);
      assert.equal(Shared.findMatchingEntry(imported, [ref])?.key, ref.key);
    });
  }
});

test("encoded decomposed Hangul handles match the same manually entered handle", () => {
  const handle = "한국채널";
  const manual = Shared.normalizeManualChannelInput(`@${handle.normalize("NFD")}`);
  const encoded = Shared.normalizeChannelRef(`/@${encodeURIComponent(handle.normalize("NFD"))}`);
  const entry = Shared.createBlockedEntry([manual], "한국 채널", blockedAt);
  const lookup = Shared.createBlockedLookup([entry]);
  // Unicode canonical-equivalence stress case. This URL form has not been
  // observed in live YouTube markup; failure does not establish user impact.
  assert.equal(Shared.findMatchingEntryInLookup(lookup, [encoded], ["한국 채널"])?.key, entry.key);
});
