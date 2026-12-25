import test from "node:test";
import assert from "node:assert/strict";
import { SUPPORTED_LOCALES, getLocaleDirection, normalizeLocale, translate } from "../i18n.js";

test("exposes the ten requested interface languages", () => {
  assert.deepEqual(SUPPORTED_LOCALES.map(item => item.code), ["ar","en","fr","es","de","it","pt","tr","ru","zh"]);
});

test("uses RTL only for Arabic", () => {
  assert.equal(getLocaleDirection("ar"), "rtl");
  for (const locale of ["en","fr","es","de","it","pt","tr","ru","zh"]) assert.equal(getLocaleDirection(locale), "ltr");
});

test("normalizes unsupported locale values to Arabic", () => {
  assert.equal(normalizeLocale("xx"), "ar");
  assert.equal(normalizeLocale(null), "ar");
});

test("translates shell labels and navigation in each supported locale", () => {
  for (const locale of SUPPORTED_LOCALES) {
    assert.ok(translate("workspace", locale).length > 0);
    assert.ok(translate("nav.dashboard", locale).length > 0);
    assert.ok(translate("nav.social", locale).length > 0);
  }
});

test("falls back to Arabic for missing keys", () => {
  assert.equal(translate("nav.e_academy", "en"), "Digital Academy");
  assert.equal(translate("missing.key", "en"), "missing.key");
});
