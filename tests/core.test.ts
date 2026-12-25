import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORLD_CITIES,
  LANGUAGES,
  READY_MESSAGES,
  PROMISES,
  FACTS_2027,
  getCountdownState,
  getZoneMidnightUtcMs,
  buildWorldTimeline,
  encodeGreetingHash,
  decodeGreetingHash,
  buildWhatsAppCaption,
  buildWhatsAppUrl,
  togglePromiseSelection,
  hermiteCurve,
  isPreviewMidnight,
} from '../js/core.js';

test('countdown computes remaining time and midnight switch', () => {
  const target = Date.UTC(2027, 0, 1, 0, 0, 0);
  const now = target - (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000;
  const state = getCountdownState(now, target, false);
  assert.equal(state.isMidnight, false);
  assert.equal(state.days, 2);
  assert.equal(state.hours, 3);
  assert.equal(state.minutes, 4);
  assert.equal(state.seconds, 5);
  assert.equal(state.padHours, '03');
  assert.equal(state.padSeconds, '05');

  const atZero = getCountdownState(target, target, false);
  assert.equal(atZero.isMidnight, true);
  assert.equal(atZero.totalMs, 0);

  const preview = getCountdownState(now, target, true);
  assert.equal(preview.isMidnight, true);
  assert.equal(isPreviewMidnight('?preview=midnight'), true);
  assert.equal(isPreviewMidnight('?foo=bar'), false);
});

test('world timeline computes accurate UTC midnights and lights up entered cities', () => {
  assert.equal(WORLD_CITIES.length, 12);
  // Kiritimati is UTC+14 -> 2026-12-31T10:00:00Z
  assert.equal(getZoneMidnightUtcMs('Pacific/Kiritimati'), Date.UTC(2026, 11, 31, 10, 0, 0));
  // India is UTC+5:30 -> 2026-12-31T18:30:00Z
  assert.equal(getZoneMidnightUtcMs('Asia/Kolkata'), Date.UTC(2026, 11, 31, 18, 30, 0));
  // London is UTC+0 -> 2027-01-01T00:00:00Z
  assert.equal(getZoneMidnightUtcMs('Europe/London'), Date.UTC(2027, 0, 1, 0, 0, 0));
  // Honolulu is UTC-10 -> 2027-01-01T10:00:00Z
  assert.equal(getZoneMidnightUtcMs('Pacific/Honolulu'), Date.UTC(2027, 0, 1, 10, 0, 0));

  // At 2026-12-31T15:00:00Z, Kiritimati (10Z), Auckland (11Z), Sydney (13Z), Tokyo (15Z) have entered 2027
  const sampleNow = Date.UTC(2026, 11, 31, 15, 0, 0);
  const timeline = buildWorldTimeline(sampleNow, 'UTC', false);
  const entered = timeline.filter((c) => c.entered2027).map((c) => c.id);
  assert.deepEqual(entered, ['kiritimati', 'auckland', 'sydney', 'tokyo']);
  const next = timeline.find((c) => c.isNext);
  assert.equal(next?.id, 'singapore');
});

test('greeting hash round-trips Unicode and preserves raw text without HTML execution', () => {
  const payload = {
    to: 'अमन <script>alert(1)</script>',
    from: 'Maa & Papa',
    message: 'كل عام وأنتم بخير — wishing you peace!',
    lang: 'ar',
    theme: 'lantern',
  };
  const hash = encodeGreetingHash(payload);
  assert.ok(hash.startsWith('#g='));
  const decoded = decodeGreetingHash(hash);
  assert.ok(decoded);
  assert.equal(decoded.to, payload.to);
  assert.equal(decoded.from, payload.from);
  assert.equal(decoded.message, payload.message);
  assert.equal(decoded.lang, 'ar');
  assert.equal(decoded.theme, 'lantern');

  assert.equal(decodeGreetingHash('#g=not-valid!!!'), null);
  assert.equal(decodeGreetingHash('#other=123'), null);

  const caption = buildWhatsAppCaption('https://example.com/' + hash, decoded);
  assert.ok(caption.includes(decoded.to));
  assert.ok(caption.includes(decoded.message));
  assert.ok(caption.includes('https://example.com/' + hash));

  const wa = buildWhatsAppUrl('https://example.com/' + hash, decoded);
  assert.ok(wa.startsWith('https://wa.me/?text='));
  assert.ok(decodeURIComponent(wa).includes(decoded.to));
  assert.ok(decodeURIComponent(wa).includes(decoded.message));
});

test('promise selection enforces max of 3 cards and exact content counts', () => {
  assert.equal(LANGUAGES.length, 7);
  assert.equal(LANGUAGES.find((l) => l.id === 'ar')?.dir, 'rtl');
  assert.equal(READY_MESSAGES.length, 6);
  assert.equal(FACTS_2027.length, 4);
  assert.equal(PROMISES.length, 6);

  let picked: string[] = [];
  picked = togglePromiseSelection(picked, 'health');
  picked = togglePromiseSelection(picked, 'family');
  picked = togglePromiseSelection(picked, 'travel');
  picked = togglePromiseSelection(picked, 'money'); // should not exceed 3
  assert.deepEqual(picked, ['health', 'family', 'travel']);
  picked = togglePromiseSelection(picked, 'family');
  assert.deepEqual(picked, ['health', 'travel']);
  picked = togglePromiseSelection(picked, 'kindness');
  assert.deepEqual(picked, ['health', 'travel', 'kindness']);
});

test('hermiteCurve hits keyframes cleanly with no overshoot', () => {
  assert.equal(hermiteCurve(1, 0.16, -0.07, 0.42, 0), 1);
  assert.ok(Math.abs(hermiteCurve(1, 0.16, -0.07, 0.42, 0.42) - 0.16) < 1e-9);
  assert.ok(Math.abs(hermiteCurve(1, 0.16, -0.07, 0.42, 1) - (-0.07)) < 1e-9);
  const mid = hermiteCurve(1, 0.16, -0.07, 0.42, 0.21);
  assert.ok(mid < 1 && mid > 0.16);
});
