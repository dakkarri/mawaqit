# Mawaqit — prayer times and the day's adhkar

A small page that calculates prayer times from the sun's position, counts down to the next prayer, and keeps a daily dhikr counter. Plain HTML, CSS and JavaScript, no library.

**Live:** https://dakkarri.github.io/mawaqit/

## What works

- **Prayer times computed, not hard-coded** — Julian day, solar declination and equation of time, then the hour angle for each prayer. No API, no network call.
- **Three calculation methods** — Diyanet (18° / 17°, with its temkin offsets), Muslim World League and the Egyptian General Authority — each with Fajr/Isha angles, and the Asr shadow factor.
- **Nine cities** across Türkiye, Egypt, Saudi Arabia, the UAE, the UK, Germany and the US, with time-zone handling that follows daylight saving (London is UTC+0 in December and UTC+1 in June).
- **Next prayer card** with the name, the time and a countdown, a highlighted row in the table, and day navigation (previous / today / next).
- **Adhkar** with a tap counter per dhikr, a progress bar, a reset, and counters that reset automatically on a new day.
- **Three languages** — Turkish, Arabic, English — with a visible switch and full RTL in Arabic; the Arabic dhikr text uses the Amiri typeface.

## Accuracy

The tests compare the calculated times with published times for four city/date/method combinations and require them to be within two minutes:

| City | Date | Method | Result |
| --- | --- | --- | --- |
| Istanbul | 21 Dec 2026 | Diyanet | matches |
| Istanbul | 21 Jun 2026 | Diyanet | matches |
| Cairo | 21 Dec 2026 | Egyptian | matches |
| London | 21 Dec 2026 | MWL | matches |

These are calculated times: for official times, follow your local authority. That is stated on the page too.

## Structure

```
index.html   shell, city/method controls, times and adhkar containers
styles.css   design system, next-prayer card, adhkar cards
logic.js     solar maths, methods, countdown, adhkar counters — pure functions
app.js       rendering, city/method/date switching, localStorage
test.js      18 tests: logic plus a headless DOM run
```

## Run and test

```bash
npm install   # jsdom for the DOM tests
npm test
```

18 tests pass, including a headless run that switches city, moves the day forward and back, taps a dhikr counter and switches language.

Built by Ziad Ghoneim.
