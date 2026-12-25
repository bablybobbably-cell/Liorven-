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

test("translates every visible primary navigation entry in all locales", () => {
  const ids = ["dashboard","e_academy","platform_admin","pages_network","ads","commercial_network","physiotherapy","doctors","behavioral_support","mental_health","support_network_admin","support_promotion","security","notifications","social","academies","academy_members","teams","players","player_media","official_docs","highlight_reels","photographers","coaches","attendance","matches","branch_reports","branch_scopes","access_control","accounts","updates"];
  for (const locale of SUPPORTED_LOCALES) {
    for (const id of ids) assert.notEqual(translate("nav." + id, locale), "nav." + id, locale + ":" + id);
  }
});

test("provides academy and notification interface labels in every locale", () => {
  const keys = ["academy.title","academy.intro","academy.library","academy.goal","academy.practice","academy.safety","academy.week","academy.complete","notifications.title","notifications.refresh","notifications.readAll","notifications.total","notifications.unread","notifications.send","notifications.audience"];
  for (const locale of SUPPORTED_LOCALES) {
    for (const key of keys) assert.notEqual(translate(key, locale), key, locale + ":" + key);
  }
});

test("provides messaging and voicemail labels in every supported locale", () => {
  const keys = ["social.title","social.intro","social.inbox","social.requests","social.voicemail","social.directory","social.conversations","social.compose","social.send","social.incomingRequests","social.accept","social.reject","social.incomingVoicemail","social.listen","social.missedCalls","social.record","social.sendVoice","social.findPlayerCoach","social.search","social.viewProfile","social.requestContact","social.myFavorites"];
  for (const locale of SUPPORTED_LOCALES) {
    const localeCode = typeof locale === "string" ? locale : locale.code;
    for (const key of keys) assert.notEqual(translate(key, localeCode), key, localeCode + ":" + key);
  }
});

test("provides academy track, lesson-title and weekly-plan translations in every locale", () => {
  const trackIds = ["technical","tactical","physical","positions"];
  const lessonIds = ["ball-control","passing-receiving","dribbling-direction","shooting-basics","scan-before-receive","move-after-pass","space-positioning","warm-up","agility-basics","cool-down","goalkeeper-basics","defender-basics","midfielder-basics","forward-basics"];
  const keys = [
    ...trackIds.map(id => "academy.track." + id + ".title"),
    ...lessonIds.map(id => "academy.lesson." + id + ".title"),
    ...Array.from({length:6}, (_,i) => ["day","focus","work","time"].map(part => "academy.week." + i + "." + part)).flat()
  ];
  for (const locale of SUPPORTED_LOCALES) {
    const localeCode = typeof locale === "string" ? locale : locale.code;
    for (const key of keys) assert.notEqual(translate(key, localeCode), key, localeCode + ":" + key);
  }
});

test("provides detailed academy lesson content in every supported locale", () => {
  const lessonIds = ["ball-control","passing-receiving","dribbling-direction","shooting-basics","scan-before-receive","move-after-pass","space-positioning","warm-up","agility-basics","cool-down","goalkeeper-basics","defender-basics","midfielder-basics","forward-basics"];
  for (const locale of SUPPORTED_LOCALES) {
    for (const id of lessonIds) {
      for (const part of ["goal","explain","practice","safety","duration"]) {
        const key = "academy.lesson." + id + "." + part;
        assert.notEqual(translate(key, locale.code), key, locale.code + ": " + key);
      }
    }
  }
});

test("translates academy track descriptions and sync guidance in every locale", () => {
  const keys = ["academy.basic","academy.track.technical.description","academy.track.tactical.description","academy.track.physical.description","academy.track.positions.description","academy.sync.unavailable","academy.sync.partial","academy.sync.connected","academy.sync.failed","academy.sync.saved","academy.disclaimer"];
  for (const locale of SUPPORTED_LOCALES) {
    for (const key of keys) assert.notEqual(translate(key, locale.code), key, locale.code + ": " + key);
  }
});

test("falls back to Arabic for missing keys", () => {
  assert.equal(translate("nav.e_academy", "en"), "Digital Academy");
  assert.equal(translate("missing.key", "en"), "missing.key");
});

test("does not silently fall back to Arabic for academy content in non-Arabic locales", () => {
  const trackIds = ["technical","tactical","physical","positions"];
  const lessonIds = ["ball-control","passing-receiving","dribbling-direction","shooting-basics","scan-before-receive","move-after-pass","space-positioning","warm-up","agility-basics","cool-down","goalkeeper-basics","defender-basics","midfielder-basics","forward-basics"];
  const keys = [
    "academy.title","academy.intro","academy.free","academy.tracks","academy.completed","academy.progress",
    "academy.library","academy.choose","academy.basic","academy.lessons","academy.selected",
    "academy.goal","academy.explain","academy.practice","academy.safety","academy.complete","academy.uncomplete",
    "academy.week","academy.weekIntro","academy.day","academy.focus","academy.training","academy.duration",
    "academy.save","academy.saving","academy.checking","academy.local","academy.disclaimer",
    ...trackIds.flatMap(id => ["title","description"].map(part => "academy.track." + id + "." + part)),
    ...lessonIds.flatMap(id => ["title","goal","explain","practice","safety","duration"].map(part => "academy.lesson." + id + "." + part)),
    ...Array.from({length:6}, (_,i) => ["day","focus","work","time"].map(part => "academy.week." + i + "." + part)).flat()
  ].filter(key => key !== "academy.week.3.time");
  for (const locale of SUPPORTED_LOCALES.filter(item => item.code !== "ar")) {
    for (const key of keys) {
      assert.notEqual(translate(key, locale.code), translate(key, "ar"), locale.code + " silently falls back for " + key);
    }
  }
});
