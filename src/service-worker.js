"use strict";

// Firefox loads these dependencies through the background scripts manifest.
if (typeof importScripts === "function") {
  importScripts("shared.js", "i18n.js");
}

const Shared = globalThis.ChannelFenceShared;
const I18n = globalThis.ChannelFenceI18n;
let currentIconPath = "";
let iconUpdate = Promise.resolve();
let blockListWrite = Promise.resolve();

// Each extension view and YouTube tab has its own copy of the list. Serialize
// read/modify/write here so simultaneous edits cannot overwrite each other.
function queueBlockListWrite(write) {
  const result = blockListWrite.then(write);
  blockListWrite = result.catch(() => undefined);
  return result;
}

async function updateBlockList(change) {
  const key = Shared.STORAGE.blocked;
  const stored = await chrome.storage.local.get(key);
  const entries = Shared.sanitizeBlockedEntries(stored[key]);
  const next = Shared.applyBlockListChange(entries, change);
  if (next === entries) return false;
  await chrome.storage.local.set({ [key]: next });
  return true;
}

function updateSeasonalIcon() {
  // Read the latest preference after any pending write has finished.
  iconUpdate = iconUpdate.catch(() => undefined).then(async () => {
    const values = await chrome.storage.local.get(Shared.STORAGE.seasonalDecorations);
    const decorated = values[Shared.STORAGE.seasonalDecorations] !== false;
    const date = new Date();
    const iconPath = Shared.iconPath(16, decorated, date);
    if (iconPath === currentIconPath) return;
    const path = Object.fromEntries([16, 32, 48, 128].map(size => [size, chrome.runtime.getURL(Shared.iconPath(size, decorated, date))]));
    await chrome.action.setIcon({ path });
    currentIconPath = iconPath;
  });
  return iconUpdate;
}

async function ensureDefaults() {
  const current = await chrome.storage.local.get(Object.keys(Shared.DEFAULTS));
  const patch = {};

  for (const [key, value] of Object.entries(Shared.DEFAULTS)) {
    if (typeof current[key] === "undefined") {
      patch[key] = value;
    }
  }

  const storedBlocked = current[Shared.STORAGE.blocked];
  if (typeof storedBlocked !== "undefined") {
    const sanitizedBlocked = Shared.sanitizeBlockedEntries(storedBlocked);
    if (JSON.stringify(storedBlocked) !== JSON.stringify(sanitizedBlocked)) {
      patch[Shared.STORAGE.blocked] = sanitizedBlocked;
    }
  }

  if (Object.keys(patch).length > 0) {
    await chrome.storage.local.set(patch);
  }
}

async function badgeState() {
  const values = await chrome.storage.local.get([
    Shared.STORAGE.enabled,
    Shared.STORAGE.blocked,
    Shared.STORAGE.showBlockCount
  ]);
  const enabled = values[Shared.STORAGE.enabled] !== false;
  const count = Shared.sanitizeBlockedEntries(values[Shared.STORAGE.blocked]).length;
  const showBlockCount = values[Shared.STORAGE.showBlockCount] === true;
  const badgeText = enabled && showBlockCount && count > 0 ? (count > 999 ? "999+" : String(count)) : "";

  return { enabled, count, badgeText };
}

async function clearGlobalActionState() {
  await chrome.action.setBadgeBackgroundColor({ color: "#ff5f46" });
  await chrome.action.setBadgeText({ text: "" });
  await chrome.action.setTitle({ title: "ChannelFence" });
}

async function updateBadgeForTab(tabId) {
  if (!Number.isInteger(tabId)) {
    return;
  }
  const { enabled, count, badgeText } = await badgeState();
  await I18n.ready;

  await chrome.action.setBadgeBackgroundColor({ color: "#ff5f46", tabId });
  await chrome.action.setBadgeText({ text: badgeText, tabId });
  await chrome.action.setTitle({
    title: enabled ? I18n.get("actionBlockedCount", String(count)) : I18n.get("actionPaused"),
    tabId
  });
}

clearGlobalActionState().catch(() => undefined);
updateSeasonalIcon().catch(() => undefined);

chrome.runtime.onInstalled.addListener(async (details) => {
  await queueBlockListWrite(ensureDefaults);
  await clearGlobalActionState();
  await updateSeasonalIcon();

  if (details.reason === "install") {
    await chrome.tabs.create({ url: chrome.runtime.getURL("ui/welcome.html") });
  }
});

chrome.runtime.onStartup.addListener(async () => {
  await queueBlockListWrite(ensureDefaults);
  await clearGlobalActionState();
  await updateSeasonalIcon();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message) {
    return false;
  }
  if (message.type === "CF_UPDATE_BLOCK_LIST") {
    queueBlockListWrite(() => updateBlockList(message.change))
      .then((changed) => sendResponse({ ok: true, changed }), () => sendResponse({ ok: false }));
    return true;
  }
  if (message.type === "CF_GET_MESSAGES") {
    I18n.loadCatalog(message.language).then(sendResponse, () => sendResponse(null));
    return true;
  }
  if (message.type === "CF_SYNC_ACTION" && Number.isInteger(sender.tab?.id)) {
    updateBadgeForTab(sender.tab.id).catch(() => undefined);
    updateSeasonalIcon().catch(() => undefined);
    return false;
  }
  if (message.type === "CF_SYNC_ICON") {
    updateSeasonalIcon().then(() => sendResponse(true), () => sendResponse(false));
    return true;
  }
  return false;
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status !== "loading") {
    return;
  }
  chrome.action.setBadgeText({ text: "", tabId }).catch(() => undefined);
  chrome.action.setTitle({ title: "ChannelFence", tabId }).catch(() => undefined);
  updateSeasonalIcon().catch(() => undefined);
});

chrome.tabs.onActivated.addListener(() => {
  updateSeasonalIcon().catch(() => undefined);
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes[Shared.STORAGE.seasonalDecorations]) {
    updateSeasonalIcon().catch(() => undefined);
  }
});
