/* Mawaqit — tests. Run: node test.js  (DOM part needs jsdom: npm install)
   The reference times below were checked against the AlAdhan API
   (api.aladhan.com) with the matching calculation method. */
'use strict';

var assert = require('assert');
var path = require('path');
var fs = require('fs');
var M = require('./logic.js');

var passed = 0;
var failures = [];
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ' + name); }
  catch (err) { failures.push(name + ' — ' + err.message); console.log('  FAIL ' + name + ' — ' + err.message); }
}

function minutesOf(hhmm) { return M.toMinutes(hhmm); }
function close(actual, expected, tolerance) {
  assert.ok(actual !== null && actual !== undefined, 'time is missing');
  var diff = Math.abs(minutesOf(actual) - minutesOf(expected));
  assert.ok(diff <= (tolerance || 2), actual + ' vs ' + expected + ' (' + diff + ' min)');
}

console.log('logic');

test('three languages with the same keys', function () {
  assert.deepStrictEqual(M.LANGS, ['tr', 'ar', 'en']);
  var base = Object.keys(M.I18N.tr).sort();
  ['ar', 'en'].forEach(function (lang) {
    assert.deepStrictEqual(Object.keys(M.I18N[lang]).sort(), base, lang + ' keys differ');
  });
  assert.strictEqual(M.I18N.ar.dir, 'rtl');
});

test('every city has coordinates and a time zone', function () {
  assert.ok(M.CITIES.length >= 6);
  M.CITIES.forEach(function (city) {
    assert.ok(city.lat > -90 && city.lat < 90, city.id + ' latitude');
    assert.ok(city.lng > -180 && city.lng < 180, city.id + ' longitude');
    assert.ok(city.tz.indexOf('/') > 0, city.id + ' time zone');
    M.LANGS.forEach(function (lang) { assert.ok(city.name[lang], city.id + ' name ' + lang); });
  });
});

test('Istanbul, 21 December 2026, Diyanet method', function () {
  var day = M.prayerTimes({ city: M.cityById('istanbul'), date: '2026-12-21', method: 'diyanet' });
  close(day.times.fajr, '06:46');
  close(day.times.sunrise, '08:18');
  close(day.times.dhuhr, '13:07');
  close(day.times.asr, '15:25');
  close(day.times.maghrib, '17:46');
  close(day.times.isha, '19:13');
});

test('Istanbul, 21 June 2026, Diyanet method', function () {
  var day = M.prayerTimes({ city: M.cityById('istanbul'), date: '2026-06-21', method: 'diyanet' });
  close(day.times.fajr, '03:24');
  close(day.times.sunrise, '05:25');
  close(day.times.dhuhr, '13:11');
  close(day.times.asr, '17:11');
  close(day.times.maghrib, '20:47');
  close(day.times.isha, '22:38');
});

test('Cairo, 21 December 2026, Egyptian method', function () {
  var day = M.prayerTimes({ city: M.cityById('cairo'), date: '2026-12-21', method: 'egypt' });
  close(day.times.fajr, '05:14');
  close(day.times.sunrise, '06:47');
  close(day.times.dhuhr, '11:53');
  close(day.times.asr, '14:41');
  close(day.times.maghrib, '16:59');
  close(day.times.isha, '18:23');
});

test('London, 21 December 2026, Muslim World League method', function () {
  var day = M.prayerTimes({ city: M.cityById('london'), date: '2026-12-21', method: 'mwl' });
  close(day.times.fajr, '05:59');
  close(day.times.sunrise, '08:04');
  close(day.times.dhuhr, '11:59');
  close(day.times.asr, '13:38');
  close(day.times.maghrib, '15:53');
  close(day.times.isha, '17:51');
});

test('times are ordered through the day', function () {
  var day = M.prayerTimes({ city: M.cityById('yozgat'), date: '2026-12-21', method: 'diyanet' });
  for (var i = 1; i < M.PRAYER_KEYS.length; i++) {
    var previous = day.minutes[M.PRAYER_KEYS[i - 1]];
    var current = day.minutes[M.PRAYER_KEYS[i]];
    assert.ok(current > previous, M.PRAYER_KEYS[i] + ' should come after ' + M.PRAYER_KEYS[i - 1]);
  }
});

test('time zone offsets follow daylight saving', function () {
  assert.strictEqual(M.tzOffsetHours('2026-12-21', 'Europe/Istanbul'), 3);
  assert.strictEqual(M.tzOffsetHours('2026-12-21', 'Europe/London'), 0);
  assert.strictEqual(M.tzOffsetHours('2026-06-21', 'Europe/London'), 1);
  assert.strictEqual(M.tzOffsetHours('2026-12-21', 'Europe/Berlin'), 1);
});

test('the next prayer is found, and after Isha it wraps to Fajr', function () {
  var day = M.prayerTimes({ city: M.cityById('istanbul'), date: '2026-12-21', method: 'diyanet' });
  var morning = M.nextPrayer(day, M.toMinutes('07:00'));
  assert.strictEqual(morning.key, 'sunrise');
  var evening = M.nextPrayer(day, M.toMinutes('18:00'));
  assert.strictEqual(evening.key, 'isha');
  assert.strictEqual(evening.minutesLeft, day.minutes.isha - M.toMinutes('18:00'));

  var late = M.nextPrayer(day, M.toMinutes('23:30'));
  assert.strictEqual(late.key, 'fajr');
  assert.strictEqual(late.tomorrow, true);
  assert.ok(late.minutesLeft > 0 && late.minutesLeft < 1440);
});

test('countdown formatting', function () {
  assert.strictEqual(M.formatCountdown(90), '1:30');
  assert.strictEqual(M.formatCountdown(9), '0:09');
  assert.strictEqual(M.formatCountdown(0), '0:00');
});

test('adhkar counters stop at the target and reset each day', function () {
  var store = { date: '2026-12-21', counts: {} };
  for (var i = 0; i < 40; i++) store = M.bumpCount(store, '2026-12-21', 'subhanallah', 33);
  assert.strictEqual(M.countFor(store, '2026-12-21', 'subhanallah'), 33);
  assert.strictEqual(M.countFor(store, '2026-12-22', 'subhanallah'), 0, 'a new day starts from zero');

  var nextDay = M.bumpCount(store, '2026-12-22', 'subhanallah', 33);
  assert.strictEqual(M.countFor(nextDay, '2026-12-22', 'subhanallah'), 1);
  assert.strictEqual(M.countFor(nextDay, '2026-12-21', 'subhanallah'), 0);
});

test('every dhikr has Arabic text, a target and translations', function () {
  assert.ok(M.ADHKAR.length >= 4);
  M.ADHKAR.forEach(function (item) {
    assert.ok(item.text.length > 5);
    assert.ok(item.target > 0);
    M.LANGS.forEach(function (lang) {
      assert.ok(item.title[lang], item.id + ' title ' + lang);
      assert.ok(item.meaning[lang], item.id + ' meaning ' + lang);
    });
  });
});

console.log('page');

var jsdom;
try { jsdom = require('jsdom'); }
catch (e) { console.log('  skip DOM tests (jsdom not installed — run: npm install)'); jsdom = null; }

function boot() {
  var html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  var dom = new jsdom.JSDOM(html, { url: 'https://mawaqit.example/', runScripts: 'outside-only', pretendToBeVisual: true });
  var win = dom.window;
  win.eval(fs.readFileSync(path.join(__dirname, 'logic.js'), 'utf8'));
  win.eval(fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8'));
  win.MawaqitApp.init();
  return { dom: dom, win: win, doc: win.document };
}

function click(win, node) { node.dispatchEvent(new win.Event('click', { bubbles: true })); }

if (jsdom) {
  test('the page lists all six times for the default city', function () {
    var env = boot();
    var rows = env.doc.querySelectorAll('#times .time-row');
    assert.strictEqual(rows.length, 6);
    rows.forEach(function (row) { assert.ok(/\d{2}:\d{2}/.test(row.querySelector('.value').textContent)); });
    assert.ok(env.doc.getElementById('heroDate').textContent.length > 0);
  });

  test('exactly one prayer is marked as next, with a countdown', function () {
    var env = boot();
    assert.strictEqual(env.doc.querySelectorAll('.time-row.is-next').length, 1);
    assert.ok(env.doc.getElementById('countdown').textContent.length > 0);
  });

  test('changing the city recomputes the times', function () {
    var env = boot();
    var before = env.doc.querySelectorAll('#times .value')[0].textContent;
    var select = env.doc.getElementById('citySelect');
    select.value = 'london';
    select.dispatchEvent(new env.win.Event('change', { bubbles: true }));
    var after = env.doc.querySelectorAll('#times .value')[0].textContent;
    assert.notStrictEqual(before, after);
    assert.strictEqual(env.win.localStorage.getItem('mawaqit.city'), 'london');
  });

  test('the day buttons move the date and the times follow', function () {
    var env = boot();
    var dateBefore = env.doc.getElementById('heroDate').textContent;
    var fajrBefore = env.doc.querySelectorAll('#times .value')[0].textContent;
    for (var i = 0; i < 5; i++) click(env.win, env.doc.getElementById('nextDay'));
    assert.notStrictEqual(env.doc.getElementById('heroDate').textContent, dateBefore);
    assert.notStrictEqual(env.doc.querySelectorAll('#times .value')[0].textContent, fajrBefore, 'fajr shifts over five days');
    click(env.win, env.doc.getElementById('todayBtn'));
    assert.strictEqual(env.doc.getElementById('heroDate').textContent, dateBefore);
    assert.strictEqual(env.doc.querySelectorAll('#times .value')[0].textContent, fajrBefore);
  });

  test('tapping a dhikr counts up and is remembered', function () {
    var env = boot();
    var button = env.doc.querySelector('[data-count="subhanallah"]');
    assert.strictEqual(button.textContent, '0 / 33');
    click(env.win, button);
    assert.strictEqual(env.doc.querySelector('[data-count="subhanallah"]').textContent, '1 / 33');
    var stored = JSON.parse(env.win.localStorage.getItem('mawaqit.adhkar.v1'));
    assert.strictEqual(stored.counts.subhanallah, 1);

    click(env.win, env.doc.querySelector('[data-reset="subhanallah"]'));
    assert.strictEqual(env.doc.querySelector('[data-count="subhanallah"]').textContent, '0 / 33');
  });

  test('language switch flips the page and translates the labels', function () {
    var env = boot();
    click(env.win, env.doc.querySelector('.langs button[data-lang="ar"]'));
    assert.strictEqual(env.doc.documentElement.dir, 'rtl');
    assert.strictEqual(env.doc.querySelector('.time-row .name').textContent.indexOf('الفجر') >= 0, true);
    click(env.win, env.doc.querySelector('.langs button[data-lang="en"]'));
    assert.strictEqual(env.doc.documentElement.dir, 'ltr');
    assert.strictEqual(env.win.localStorage.getItem('mawaqit.lang'), 'en');
  });
}

console.log('\n' + passed + ' passed, ' + failures.length + ' failed');
if (failures.length) { failures.forEach(function (f) { console.log(' - ' + f); }); process.exit(1); }
process.exit(0);
