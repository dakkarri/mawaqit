/* Mawaqit — prayer times, countdown and adhkar counters. */
(function () {
  'use strict';

  var M = window.Mawaqit;
  var LANG_KEY = 'mawaqit.lang';
  var CITY_KEY = 'mawaqit.city';
  var METHOD_KEY = 'mawaqit.method';
  var ADHKAR_KEY = 'mawaqit.adhkar.v1';

  var state = {
    lang: 'tr',
    cityId: 'yozgat',
    method: 'diyanet',
    date: null,
    adhkar: null,
    timer: null
  };

  var el = {};

  function t(key) {
    var dict = M.I18N[state.lang] || M.I18N.tr;
    return dict[key] || M.I18N.tr[key] || key;
  }

  function read(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }

  function write(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  function detectLang() {
    var saved = read(LANG_KEY);
    if (saved && M.LANGS.indexOf(saved) >= 0) return saved;
    var nav = String(navigator.language || 'tr').slice(0, 2).toLowerCase();
    if (nav === 'ar') return 'ar';
    if (nav === 'en') return 'en';
    return 'tr';
  }

  function city() { return M.cityById(state.cityId) || M.CITIES[0]; }

  function today() { return M.todayISOIn(city().tz, new Date()); }

  function applyLanguage() {
    var dict = M.I18N[state.lang];
    document.documentElement.lang = state.lang;
    document.documentElement.dir = dict.dir;

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-i18n');
      if (dict[key]) nodes[i].textContent = dict[key];
    }
    var langButtons = document.querySelectorAll('.langs button');
    for (var b = 0; b < langButtons.length; b++) {
      langButtons[b].setAttribute('aria-pressed', String(langButtons[b].getAttribute('data-lang') === state.lang));
    }
    renderSelects();
    renderTimes();
    renderAdhkar();
  }

  function renderSelects() {
    if (el.citySelect) {
      el.citySelect.innerHTML = '';
      M.CITIES.forEach(function (c) {
        var option = document.createElement('option');
        option.value = c.id;
        option.textContent = c.name[state.lang] || c.name.en;
        if (c.id === state.cityId) option.selected = true;
        el.citySelect.appendChild(option);
      });
    }
    if (el.methodSelect) {
      el.methodSelect.innerHTML = '';
      Object.keys(M.METHODS).forEach(function (id) {
        var option = document.createElement('option');
        option.value = id;
        option.textContent = t(M.METHODS[id].key);
        if (id === state.method) option.selected = true;
        el.methodSelect.appendChild(option);
      });
    }
  }

  function currentDay() {
    return M.prayerTimes({ city: city(), date: state.date, method: state.method });
  }

  function renderTimes() {
    var day = currentDay();
    if (!day || !el.times) return;

    var nowMinutes = M.nowMinutesIn(city().tz, new Date());
    var isToday = state.date === today();
    var next = isToday ? M.nextPrayer(day, nowMinutes) : null;

    el.times.innerHTML = '';
    M.PRAYER_KEYS.forEach(function (key) {
      var row = document.createElement('li');
      row.className = 'time-row' + (next && next.key === key ? ' is-next' : '');
      row.setAttribute('data-prayer', key);

      var name = document.createElement('span');
      name.className = 'name';
      name.textContent = t(key);
      if (next && next.key === key) {
        var badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = t('nextPrayer');
        name.appendChild(badge);
      }

      var value = document.createElement('span');
      value.className = 'value';
      value.textContent = day.times[key] || '—';

      row.appendChild(name);
      row.appendChild(value);
      el.times.appendChild(row);
    });

    if (el.heroDate) {
      el.heroDate.textContent = M.formatDate(state.date, state.lang) + ' · ' + (city().name[state.lang] || city().name.en);
    }
    if (next) {
      if (el.nextName) el.nextName.textContent = t(next.key);
      if (el.nextTime) el.nextTime.textContent = day.times[next.key];
      if (el.countdown) el.countdown.textContent = M.formatCountdown(next.minutesLeft) + ' ' + t('remaining');
    } else {
      if (el.nextName) el.nextName.textContent = t('timesTitle');
      if (el.nextTime) el.nextTime.textContent = '';
      if (el.countdown) el.countdown.textContent = '';
    }
  }

  function renderAdhkar() {
    if (!el.adhkar) return;
    var date = today();
    el.adhkar.innerHTML = '';

    M.ADHKAR.forEach(function (item) {
      var count = M.countFor(state.adhkar, date, item.id);
      var card = document.createElement('article');
      card.className = 'dhikr';
      card.setAttribute('data-dhikr', item.id);

      var title = document.createElement('h3');
      title.textContent = item.title[state.lang] || item.title.en;

      var arabic = document.createElement('p');
      arabic.className = 'arabic';
      arabic.lang = 'ar';
      arabic.dir = 'rtl';
      arabic.textContent = item.text;

      var meaning = document.createElement('p');
      meaning.className = 'meaning';
      meaning.textContent = item.meaning[state.lang] || item.meaning.en;

      var foot = document.createElement('div');
      foot.className = 'dhikr-foot';

      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'count-btn' + (count >= item.target ? ' done' : '');
      button.setAttribute('data-count', item.id);
      button.textContent = count + ' / ' + item.target;
      button.addEventListener('click', function () {
        state.adhkar = M.bumpCount(state.adhkar, date, item.id, item.target);
        write(ADHKAR_KEY, JSON.stringify(state.adhkar));
        renderAdhkar();
      });

      var bar = document.createElement('div');
      bar.className = 'bar';
      var fill = document.createElement('span');
      fill.style.width = Math.round((count / item.target) * 100) + '%';
      bar.appendChild(fill);

      var reset = document.createElement('button');
      reset.type = 'button';
      reset.className = 'reset';
      reset.setAttribute('data-reset', item.id);
      reset.textContent = t('reset');
      reset.addEventListener('click', function () {
        var next = { date: date, counts: {} };
        if (state.adhkar && state.adhkar.date === date) {
          Object.keys(state.adhkar.counts).forEach(function (key) { next.counts[key] = state.adhkar.counts[key]; });
        }
        next.counts[item.id] = 0;
        state.adhkar = next;
        write(ADHKAR_KEY, JSON.stringify(state.adhkar));
        renderAdhkar();
      });

      foot.appendChild(button);
      foot.appendChild(bar);
      foot.appendChild(reset);

      card.appendChild(title);
      card.appendChild(arabic);
      card.appendChild(meaning);
      card.appendChild(foot);
      el.adhkar.appendChild(card);
    });
  }

  function loadAdhkar() {
    try {
      var raw = read(ADHKAR_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && parsed.counts) return parsed;
    } catch (e) { /* ignore */ }
    return { date: today(), counts: {} };
  }

  function bind() {
    el.citySelect = document.getElementById('citySelect');
    el.methodSelect = document.getElementById('methodSelect');
    el.times = document.getElementById('times');
    el.adhkar = document.getElementById('adhkar');
    el.nextName = document.getElementById('nextName');
    el.nextTime = document.getElementById('nextTime');
    el.countdown = document.getElementById('countdown');
    el.heroDate = document.getElementById('heroDate');

    var langButtons = document.querySelectorAll('.langs button');
    for (var i = 0; i < langButtons.length; i++) {
      langButtons[i].addEventListener('click', function (event) {
        var lang = event.currentTarget.getAttribute('data-lang');
        if (M.LANGS.indexOf(lang) < 0) return;
        state.lang = lang;
        write(LANG_KEY, lang);
        applyLanguage();
      });
    }

    el.citySelect.addEventListener('change', function () {
      state.cityId = el.citySelect.value;
      write(CITY_KEY, state.cityId);
      state.date = today();
      renderTimes();
    });

    el.methodSelect.addEventListener('change', function () {
      state.method = el.methodSelect.value;
      write(METHOD_KEY, state.method);
      renderTimes();
    });

    document.getElementById('prevDay').addEventListener('click', function () {
      state.date = M.addDays(state.date, -1);
      renderTimes();
    });
    document.getElementById('nextDay').addEventListener('click', function () {
      state.date = M.addDays(state.date, 1);
      renderTimes();
    });
    document.getElementById('todayBtn').addEventListener('click', function () {
      state.date = today();
      renderTimes();
    });
  }

  function init() {
    if (window.__mawaqitInit) return;
    window.__mawaqitInit = true;
    state.lang = detectLang();
    var savedCity = read(CITY_KEY);
    state.cityId = savedCity && M.cityById(savedCity) ? savedCity : 'yozgat';
    var savedMethod = read(METHOD_KEY);
    state.method = savedMethod && M.METHODS[savedMethod] ? savedMethod : 'diyanet';
    state.date = today();
    state.adhkar = loadAdhkar();
    bind();
    applyLanguage();

    state.timer = window.setInterval(function () {
      if (state.date === today()) renderTimes();
    }, 30000);
  }

  window.MawaqitApp = { state: state, init: init, renderTimes: renderTimes, renderAdhkar: renderAdhkar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
