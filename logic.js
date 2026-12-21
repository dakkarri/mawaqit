/* Mawaqit — prayer times from the sun's position, plus adhkar.
   Pure functions and data only. Browser: window.Mawaqit. Node: module.exports. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Mawaqit = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var LANGS = ['tr', 'ar', 'en'];

  var I18N = {
    tr: {
      dir: 'ltr',
      brand: 'Mawaqit',
      tagline: 'Namaz vakitleri ve günün zikirleri',
      city: 'Şehir',
      date: 'Tarih',
      prev: 'Önceki gün',
      today: 'Bugün',
      next: 'Sonraki gün',
      fajr: 'İmsak',
      sunrise: 'Güneş',
      dhuhr: 'Öğle',
      asr: 'İkindi',
      maghrib: 'Akşam',
      isha: 'Yatsı',
      nextPrayer: 'Sıradaki vakit',
      remaining: 'kaldı',
      method: 'Hesap yöntemi',
      methodDiyanet: 'Diyanet (18° / 17°)',
      methodMwl: 'Dünya İslam Birliği (18° / 17°)',
      methodEgypt: 'Mısır Genel Araştırma (19.5° / 17.5°)',
      adhkarTitle: 'Günün zikirleri',
      adhkarLead: 'Dokunarak sayın. Sayaç her gün sıfırlanır.',
      target: 'hedef',
      reset: 'Sıfırla',
      done: 'Tamamlandı',
      timesTitle: 'Vakitler',
      demoNote: 'Portföy çalışması: vakitler güneş hesabıyla bulunur, resmî vakitler için bulunduğunuz yerin diyanet takvimine bakın.',
      langLabel: 'Dil',
      tz: 'Saat dilimi',
      adhkarMorning: 'Sabah zikri',
      adhkarEvening: 'Akşam zikri',
      adhkarSleep: 'Uyumadan önce',
      adhkarGeneral: 'Gün içinde'
    },
    ar: {
      dir: 'rtl',
      brand: 'مواقيت',
      tagline: 'مواقيت الصلاة وأذكار اليوم',
      city: 'المدينة',
      date: 'التاريخ',
      prev: 'اليوم السابق',
      today: 'اليوم',
      next: 'اليوم التالي',
      fajr: 'الفجر',
      sunrise: 'الشروق',
      dhuhr: 'الظهر',
      asr: 'العصر',
      maghrib: 'المغرب',
      isha: 'العشاء',
      nextPrayer: 'الصلاة القادمة',
      remaining: 'متبقي',
      method: 'طريقة الحساب',
      methodDiyanet: 'ديانت (١٨° / ١٧°)',
      methodMwl: 'رابطة العالم الإسلامي (١٨° / ١٧°)',
      methodEgypt: 'الهيئة المصرية العامة (١٩.٥° / ١٧.٥°)',
      adhkarTitle: 'أذكار اليوم',
      adhkarLead: 'اضغط للعدّ. يُصفَّر العداد كل يوم.',
      target: 'الهدف',
      reset: 'تصفير',
      done: 'تم',
      timesTitle: 'المواقيت',
      demoNote: 'عمل بورتفوليو: المواقيت محسوبة من موضع الشمس، وللمواعيد الرسمية راجع تقويم بلدك.',
      langLabel: 'اللغة',
      tz: 'المنطقة الزمنية',
      adhkarMorning: 'أذكار الصباح',
      adhkarEvening: 'أذكار المساء',
      adhkarSleep: 'قبل النوم',
      adhkarGeneral: 'في اليوم'
    },
    en: {
      dir: 'ltr',
      brand: 'Mawaqit',
      tagline: 'Prayer times and the day’s adhkar',
      city: 'City',
      date: 'Date',
      prev: 'Previous day',
      today: 'Today',
      next: 'Next day',
      fajr: 'Fajr',
      sunrise: 'Sunrise',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
      nextPrayer: 'Next prayer',
      remaining: 'left',
      method: 'Calculation method',
      methodDiyanet: 'Diyanet (18° / 17°)',
      methodMwl: 'Muslim World League (18° / 17°)',
      methodEgypt: 'Egyptian General Authority (19.5° / 17.5°)',
      adhkarTitle: 'Adhkar of the day',
      adhkarLead: 'Tap to count. Counters reset every day.',
      target: 'target',
      reset: 'Reset',
      done: 'Done',
      timesTitle: 'Prayer times',
      demoNote: 'Portfolio piece: times are calculated from the sun’s position — check your local authority for official times.',
      langLabel: 'Language',
      tz: 'Time zone',
      adhkarMorning: 'Morning adhkar',
      adhkarEvening: 'Evening adhkar',
      adhkarSleep: 'Before sleep',
      adhkarGeneral: 'Through the day'
    }
  };

  var CITIES = [
    { id: 'istanbul', lat: 41.0082, lng: 28.9784, tz: 'Europe/Istanbul', name: { tr: 'İstanbul', ar: 'إسطنبول', en: 'Istanbul' } },
    { id: 'ankara', lat: 39.9334, lng: 32.8597, tz: 'Europe/Istanbul', name: { tr: 'Ankara', ar: 'أنقرة', en: 'Ankara' } },
    { id: 'yozgat', lat: 39.82, lng: 34.8044, tz: 'Europe/Istanbul', name: { tr: 'Yozgat', ar: 'يوزغات', en: 'Yozgat' } },
    { id: 'cairo', lat: 30.0444, lng: 31.2357, tz: 'Africa/Cairo', name: { tr: 'Kahire', ar: 'القاهرة', en: 'Cairo' } },
    { id: 'riyadh', lat: 24.7136, lng: 46.6753, tz: 'Asia/Riyadh', name: { tr: 'Riyad', ar: 'الرياض', en: 'Riyadh' } },
    { id: 'dubai', lat: 25.2048, lng: 55.2708, tz: 'Asia/Dubai', name: { tr: 'Dubai', ar: 'دبي', en: 'Dubai' } },
    { id: 'london', lat: 51.5074, lng: -0.1278, tz: 'Europe/London', name: { tr: 'Londra', ar: 'لندن', en: 'London' } },
    { id: 'berlin', lat: 52.52, lng: 13.405, tz: 'Europe/Berlin', name: { tr: 'Berlin', ar: 'برلين', en: 'Berlin' } },
    { id: 'newyork', lat: 40.7128, lng: -74.006, tz: 'America/New_York', name: { tr: 'New York', ar: 'نيويورك', en: 'New York' } }
  ];

  /*
   * Fajr and Isha depression angles per method.
   * Diyanet also applies its temkin (safety margin) offsets in minutes,
   * which is why its published times differ slightly from the raw sun angles.
   */
  var METHODS = {
    diyanet: { fajr: 18, isha: 17, key: 'methodDiyanet', adjust: { sunrise: -7, dhuhr: 5, asr: 4, maghrib: 7 } },
    mwl: { fajr: 18, isha: 17, key: 'methodMwl', adjust: {} },
    egypt: { fajr: 19.5, isha: 17.5, key: 'methodEgypt', adjust: {} }
  };

  var PRAYER_KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

  var ADHKAR = [
    {
      id: 'subhanallah',
      target: 33,
      title: { tr: 'Sübhânallâh', ar: 'سبحان الله', en: 'Subhan Allah' },
      text: 'سُبْحَانَ اللَّهِ',
      meaning: { tr: 'Allah’ı tenzih ederim.', ar: 'تنزيه لله عن كل نقص.', en: 'Glory be to God.' }
    },
    {
      id: 'alhamdulillah',
      target: 33,
      title: { tr: 'Elhamdülillâh', ar: 'الحمد لله', en: 'Alhamdulillah' },
      text: 'الْحَمْدُ لِلَّهِ',
      meaning: { tr: 'Hamd Allah’a mahsustur.', ar: 'الشكر كله لله.', en: 'All praise belongs to God.' }
    },
    {
      id: 'allahuakbar',
      target: 34,
      title: { tr: 'Allâhü ekber', ar: 'الله أكبر', en: 'Allahu Akbar' },
      text: 'اللَّهُ أَكْبَرُ',
      meaning: { tr: 'Allah en büyüktür.', ar: 'الله أعظم من كل شيء.', en: 'God is the greatest.' }
    },
    {
      id: 'istighfar',
      target: 100,
      title: { tr: 'İstiğfar', ar: 'الاستغفار', en: 'Istighfar' },
      text: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
      meaning: { tr: 'Allah’tan bağışlanma diler, O’na tevbe ederim.', ar: 'أطلب المغفرة وأتوب إلى الله.', en: 'I seek God’s forgiveness and turn to Him.' }
    },
    {
      id: 'ayatkursi',
      target: 1,
      title: { tr: 'Âyetü’l-Kürsî', ar: 'آية الكرسي', en: 'Ayat al-Kursi' },
      text: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',
      meaning: { tr: 'Bakara sûresinin 255. âyeti.', ar: 'الآية ٢٥٥ من سورة البقرة.', en: 'Verse 255 of Surat al-Baqarah.' }
    },
    {
      id: 'salawat',
      target: 10,
      title: { tr: 'Salât ve selâm', ar: 'الصلاة على النبي', en: 'Salawat' },
      text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ وَسَلِّمْ',
      meaning: { tr: 'Peygambere salât ve selâm.', ar: 'الصلاة والسلام على النبي وآله.', en: 'Blessings on the Prophet and his family.' }
    }
  ];

  var RAD = Math.PI / 180;

  function sin(deg) { return Math.sin(deg * RAD); }
  function cos(deg) { return Math.cos(deg * RAD); }
  function tan(deg) { return Math.tan(deg * RAD); }
  function arcsin(x) { return Math.asin(x) / RAD; }
  function arccos(x) { return Math.acos(x) / RAD; }
  function arctan(x) { return Math.atan(x) / RAD; }
  function arccot(x) { return Math.atan(1 / x) / RAD; }
  function fixAngle(a) { return a - 360 * Math.floor(a / 360); }
  function fixHour(a) { var h = a - 24 * Math.floor(a / 24); return h < 0 ? h + 24 : h; }

  function julianDay(year, month, day) {
    if (month <= 2) { year -= 1; month += 12; }
    var a = Math.floor(year / 100);
    var b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + b - 1524.5;
  }

  /* Sun declination and equation of time for a Julian day. */
  function sunPosition(jd) {
    var d = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * d);
    var q = fixAngle(280.459 + 0.98564736 * d);
    var l = fixAngle(q + 1.915 * sin(g) + 0.02 * sin(2 * g));
    var e = 23.439 - 0.00000036 * d;
    var ra = fixHour(Math.atan2(cos(e) * sin(l), cos(l)) / RAD / 15);
    return {
      declination: arcsin(sin(e) * sin(l)),
      equation: q / 15 - ra
    };
  }

  /* Offset of a time zone from UTC on a date, in hours (east positive). */
  function tzOffsetHours(dateISO, timeZone) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateISO || ''));
    if (!m) return 0;
    var utcNoon = Date.UTC(+m[1], +m[2] - 1, +m[3], 12, 0, 0);
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: timeZone, hour12: false,
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
      }).formatToParts(new Date(utcNoon));
      var out = {};
      parts.forEach(function (part) { if (part.type !== 'literal') out[part.type] = part.value; });
      var wall = Date.UTC(+out.year, +out.month - 1, +out.day, +out.hour % 24, +out.minute, 0);
      return Math.round(((wall - utcNoon) / 3600000) * 100) / 100;
    } catch (e) {
      return 0;
    }
  }

  function timeAtAngle(angle, lat, declination) {
    var numerator = -sin(angle) - sin(declination) * sin(lat);
    var denominator = cos(declination) * cos(lat);
    var ratio = numerator / denominator;
    if (ratio > 1 || ratio < -1) return null; // sun never reaches the angle that day
    return arccos(ratio) / 15;
  }

  function toHHMM(hours) {
    if (hours === null || hours === undefined || isNaN(hours)) return null;
    var total = Math.round(hours * 60);
    total = ((total % 1440) + 1440) % 1440;
    var h = Math.floor(total / 60);
    var m = total % 60;
    return (h < 10 ? '0' + h : h) + ':' + (m < 10 ? '0' + m : m);
  }

  function toMinutes(hhmm) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
    if (!m) return null;
    return (+m[1]) * 60 + (+m[2]);
  }

  /*
   * Prayer times for a city on a date.
   * options: {method: 'diyanet'|'mwl'|'egypt', asrFactor: 1|2}
   */
  function prayerTimes(options) {
    var city = options.city;
    var date = options.date;
    var method = METHODS[options.method] || METHODS.diyanet;
    var asrFactor = options.asrFactor || 1;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || ''));
    if (!m) return null;

    var jd = julianDay(+m[1], +m[2], +m[3]);
    var sun = sunPosition(jd);
    var tz = tzOffsetHours(date, city.tz);
    var dhuhr = 12 + tz - city.lng / 15 - sun.equation;

    var sunriseHour = dhuhr - timeAtAngle(0.833, city.lat, sun.declination);
    var sunsetHour = dhuhr + timeAtAngle(0.833, city.lat, sun.declination);
    var fajrHour = dhuhr - timeAtAngle(method.fajr, city.lat, sun.declination);
    var ishaHour = dhuhr + timeAtAngle(method.isha, city.lat, sun.declination);
    var asrAngle = -arccot(asrFactor + tan(Math.abs(city.lat - sun.declination)));
    var asrHour = dhuhr + timeAtAngle(asrAngle, city.lat, sun.declination);

    var adjust = method.adjust || {};
    function shifted(hours, key) {
      var minutes = hours * 60 + (adjust[key] || 0);
      return toHHMM(minutes / 60);
    }

    var times = {
      fajr: shifted(fajrHour, 'fajr'),
      sunrise: shifted(sunriseHour, 'sunrise'),
      dhuhr: shifted(dhuhr, 'dhuhr'),
      asr: shifted(asrHour, 'asr'),
      maghrib: shifted(sunsetHour, 'maghrib'),
      isha: shifted(ishaHour, 'isha')
    };

    return {
      date: date,
      cityId: city.id,
      method: options.method || 'diyanet',
      times: times,
      minutes: PRAYER_KEYS.reduce(function (acc, key) {
        acc[key] = toMinutes(times[key]);
        return acc;
      }, {})
    };
  }

  /* The next prayer after nowMinutes; wraps to tomorrow's Fajr after Isha. */
  function nextPrayer(day, nowMinutes) {
    for (var i = 0; i < PRAYER_KEYS.length; i++) {
      var key = PRAYER_KEYS[i];
      var at = day.minutes[key];
      if (at === null || at === undefined) continue;
      if (at > nowMinutes) return { key: key, at: at, minutesLeft: at - nowMinutes };
    }
    return { key: 'fajr', at: day.minutes.fajr, minutesLeft: 1440 - nowMinutes + day.minutes.fajr, tomorrow: true };
  }

  function formatCountdown(minutesLeft) {
    var total = Math.max(0, Math.round(minutesLeft));
    var h = Math.floor(total / 60);
    var m = total % 60;
    return (h > 0 ? h + ':' : '0:') + (m < 10 ? '0' + m : m);
  }

  function cityById(id) {
    for (var i = 0; i < CITIES.length; i++) if (CITIES[i].id === id) return CITIES[i];
    return null;
  }

  /* Wall-clock minutes now in the city's time zone. */
  function nowMinutesIn(timeZone, date) {
    var d = date || new Date();
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: timeZone, hour12: false, hour: '2-digit', minute: '2-digit'
      }).formatToParts(d);
      var out = {};
      parts.forEach(function (part) { if (part.type !== 'literal') out[part.type] = part.value; });
      return (parseInt(out.hour, 10) % 24) * 60 + parseInt(out.minute, 10);
    } catch (e) {
      return d.getHours() * 60 + d.getMinutes();
    }
  }

  function todayISOIn(timeZone, date) {
    var d = date || new Date();
    try {
      var parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: timeZone, year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(d);
      var out = {};
      parts.forEach(function (part) { if (part.type !== 'literal') out[part.type] = part.value; });
      return out.year + '-' + out.month + '-' + out.day;
    } catch (e) {
      var y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
      return y + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
    }
  }

  function addDays(iso, delta) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return iso;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
  }

  var LOCALES = { tr: 'tr-TR', ar: 'ar-EG-u-nu-latn', en: 'en-GB' };

  function formatDate(iso, lang) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return iso;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    try {
      return new Intl.DateTimeFormat(LOCALES[lang] || 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d);
    } catch (e) {
      return iso;
    }
  }

  /* Adhkar counters are stored per day: {date, counts:{id:number}} */
  function bumpCount(store, date, id, target) {
    var next = { date: date, counts: {} };
    if (store && store.date === date && store.counts) {
      Object.keys(store.counts).forEach(function (key) { next.counts[key] = store.counts[key]; });
    }
    var current = next.counts[id] || 0;
    next.counts[id] = Math.min(target, current + 1);
    return next;
  }

  function countFor(store, date, id) {
    if (!store || store.date !== date || !store.counts) return 0;
    return store.counts[id] || 0;
  }

  return {
    LANGS: LANGS,
    I18N: I18N,
    CITIES: CITIES,
    METHODS: METHODS,
    PRAYER_KEYS: PRAYER_KEYS,
    ADHKAR: ADHKAR,
    prayerTimes: prayerTimes,
    nextPrayer: nextPrayer,
    formatCountdown: formatCountdown,
    cityById: cityById,
    toMinutes: toMinutes,
    toHHMM: toHHMM,
    tzOffsetHours: tzOffsetHours,
    nowMinutesIn: nowMinutesIn,
    todayISOIn: todayISOIn,
    addDays: addDays,
    formatDate: formatDate,
    bumpCount: bumpCount,
    countFor: countFor
  };
});
