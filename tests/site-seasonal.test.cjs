"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

// Keep the page landmarks separate from the decorations the script adds and removes.
function element(landmarks = {}) {
  const children = new Set();
  const classes = new Set();
  function append(child) {
    children.add(child);
    child.remove = () => children.delete(child);
  }
  return Object.assign(new EventTarget(), {
    children, append, prepend: append,
    classList: {
      add: name => classes.add(name),
      remove: (...names) => names.forEach(name => classes.delete(name)),
      toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
      contains: name => classes.has(name)
    },
    querySelector(selector) {
      return landmarks[selector] || [...children].find(child => "." + child.className === selector);
    },
    getAttribute(name) { return this[name] ?? null; },
    setAttribute(name, value) { this[name] = value; },
    removeAttribute(name) { delete this[name]; }
  });
}

test("seasonal artwork rolls over on focus and visibility changes without duplicate decorations", () => {
  const wordmark = element();
  const brand = element({ ":scope > span": wordmark });
  brand.setAttribute("aria-describedby", "home-description");
  const footer = element();
  const icons = [48, 128].map(size => Object.assign(element(), { src: `assets/icons/channelfence-${size}.png` }));
  const document = element({ ".site-header": element({ ".brand": brand }), footer });
  document.documentElement = element();
  document.createElement = () => element();
  document.querySelectorAll = () => icons;
  const window = new EventTarget();
  let month = 11;
  const script = fs.readFileSync(path.join(__dirname, "../site/seasonal.js"), "utf8");
  vm.runInNewContext(script, { document, window, Date: class { getMonth() { return month; } } });

  function checkSeason(december) {
    assert.equal(document.documentElement.classList.contains("site-christmas"), december);
    assert.equal(wordmark.classList.contains("seasonal-wordmark"), december);
    assert.deepEqual(icons.map(icon => icon.src), [48, 128].map(size =>
      `assets/icons/channelfence-${december ? "christmas-" : ""}${size}.png`));
    assert.equal(brand.getAttribute("aria-describedby"),
      december ? "home-description seasonal-brand-note" : "home-description");
    for (const [host, name] of [[wordmark, "brand-snow"], [brand, "brand-seasonal-note"], [footer, "seasonal-lights"]]) {
      assert.deepEqual(Array.from(host.children, child => child.className), december ? [name] : []);
    }
  }

  checkSeason(true);
  month = 0;
  window.dispatchEvent(new Event("focus"));
  checkSeason(false);

  month = 11;
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  checkSeason(false);
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  checkSeason(true);
  window.dispatchEvent(new Event("pageshow"));
  window.dispatchEvent(new Event("focus"));
  checkSeason(true);
});
