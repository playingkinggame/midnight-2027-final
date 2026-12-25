/**
 * MIDNIGHT 2027 — Pure domain logic (no DOM dependencies).
 * Shared by browser modules and Node unit tests.
 */

export const LANGUAGES = [
  { id: 'en', label: 'English', greeting: 'Happy New Year', dir: 'ltr', lang: 'en', fontClass: 'script-latin' },
  { id: 'hi', label: 'हिन्दी', greeting: 'नव वर्ष की शुभकामनाएँ', dir: 'ltr', lang: 'hi', fontClass: 'script-devanagari' },
  { id: 'ta', label: 'தமிழ்', greeting: 'புத்தாண்டு வாழ்த்துகள்', dir: 'ltr', lang: 'ta', fontClass: 'script-tamil' },
  { id: 'es', label: 'Español', greeting: 'Feliz Año Nuevo', dir: 'ltr', lang: 'es', fontClass: 'script-latin' },
  { id: 'fr', label: 'Français', greeting: 'Bonne année', dir: 'ltr', lang: 'fr', fontClass: 'script-latin' },
  { id: 'zh', label: '中文', greeting: '新年快乐', dir: 'ltr', lang: 'zh', fontClass: 'script-cjk' },
  { id: 'ar', label: 'العربية', greeting: 'كل عام وأنتم بخير', dir: 'rtl', lang: 'ar', fontClass: 'script-arabic' },
];

export const READY_MESSAGES = [
  'May 2027 be gentle with you and generous to your dreams.',
  "New year, same us. I wouldn't change that part.",
  'Wishing you good health, calm mornings and big wins.',
  'Thank you for being there in 2026. See you in every month of 2027.',
  "To our team: proud of what we built, excited for what's next.",
  'Maa, Papa, may this year bring you rest and joy.',
];

export const THEMES = [
  { id: 'midnight', label: 'Midnight Sky', bg: '#0E1024', bg2: '#1B1D3B', accent: '#F2C879', secondary: '#C5794B', text: '#EDE3DA', muted: 'rgba(237,227,218,0.76)', border: 'rgba(242,200,121,0.34)' },
  { id: 'ember', label: 'Warm Ember', bg: '#121110', bg2: '#2B1B15', accent: '#F2C879', secondary: '#C5794B', text: '#EDE3DA', muted: 'rgba(237,227,218,0.76)', border: 'rgba(197,121,75,0.45)' },
  { id: 'lantern', label: 'Lantern River', bg: '#111322', bg2: '#3B241E', accent: '#F2C879', secondary: '#C5794B', text: '#EDE3DA', muted: 'rgba(237,227,218,0.78)', border: 'rgba(242,200,121,0.38)' },
  { id: 'dawn', label: 'Dawn Lilac', bg: '#C3C3CD', bg2: '#E3D9D4', accent: '#14182A', secondary: '#9E542B', text: '#14182A', muted: 'rgba(20,24,42,0.72)', border: 'rgba(20,24,42,0.22)' },
];

export const PROMISES = [
  { id: 'health', title: 'Health', line: 'Move gently, sleep deeply, care for the body that carries me.' },
  { id: 'learning', title: 'Learning', line: 'Stay curious, read more slowly, try one difficult thing.' },
  { id: 'family', title: 'Family', line: 'Call sooner, listen longer, show up for the ordinary days.' },
  { id: 'money', title: 'Money', line: 'Spend with intention, save quietly, build room to breathe.' },
  { id: 'travel', title: 'Travel', line: 'Step outside routine and see one new horizon up close.' },
  { id: 'kindness', title: 'Kindness', line: 'Speak softly, forgive faster, leave places warmer than I found them.' },
];

export const FACTS_2027 = [
  {
    index: '01',
    date: 'Friday 1 January',
    title: 'The year opens into a weekend',
    body: 'Friday 1 January: the year opens into a weekend.',
    slot: 'sky',
    accent: 'gold',
  },
  {
    index: '02',
    date: '6 February',
    title: 'Lunar New Year',
    body: '6 February: Lunar New Year, Year of the Fire Goat.',
    slot: 'arch',
    accent: 'ember',
  },
  {
    index: '03',
    date: '24 June to 25 July',
    title: "FIFA Women's World Cup",
    body: "24 June to 25 July: FIFA Women's World Cup in Brazil.",
    slot: 'river',
    accent: 'gold',
  },
  {
    index: '04',
    date: '2 August',
    title: 'Total solar eclipse',
    body: '2 August: total solar eclipse, up to 6 minutes 23 seconds of darkness.',
    slot: 'dawn',
    accent: 'lilac',
  },
];

export const WORLD_CITIES = [
  { id: 'kiritimati', name: 'Kiritimati', timeZone: 'Pacific/Kiritimati', region: 'Line Islands' },
  { id: 'auckland', name: 'Auckland', timeZone: 'Pacific/Auckland', region: 'New Zealand' },
  { id: 'sydney', name: 'Sydney', timeZone: 'Australia/Sydney', region: 'Australia' },
  { id: 'tokyo', name: 'Tokyo', timeZone: 'Asia/Tokyo', region: 'Japan' },
  { id: 'singapore', name: 'Singapore', timeZone: 'Asia/Singapore', region: 'Singapore' },
  { id: 'india', name: 'India', timeZone: 'Asia/Kolkata', region: 'IST' },
  { id: 'dubai', name: 'Dubai', timeZone: 'Asia/Dubai', region: 'UAE' },
  { id: 'london', name: 'London', timeZone: 'Europe/London', region: 'UK' },
  { id: 'sao-paulo', name: 'Sao Paulo', timeZone: 'America/Sao_Paulo', region: 'Brazil' },
  { id: 'new-york', name: 'New York', timeZone: 'America/New_York', region: 'USA' },
  { id: 'los-angeles', name: 'Los Angeles', timeZone: 'America/Los_Angeles', region: 'USA' },
  { id: 'honolulu', name: 'Honolulu', timeZone: 'Pacific/Honolulu', region: 'Hawaii' },
];

export function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

export function seg(p, a, b) {
  if (b === a) return p >= b ? 1 : 0;
  return clamp((p - a) / (b - a), 0, 1);
}

/**
 * Monotone cubic Hermite spline through [a, b, c] at u = 0, ub, 1.
 * Reused directly from the reference arch-dive motion curve.
 */
export function hermiteCurve(a, b, c, ub, u) {
  const uu = clamp(u, 0, 1);
  const h0 = ub;
  const h1 = 1 - ub;
  const d0 = (b - a) / h0;
  const d1 = (c - b) / h1;
  const m1 = d0 * d1 > 0 ? (h0 + h1) / (h0 / d0 + h1 / d1) : 0;
  let p0, p1, m0, m2, h, t;
  if (uu <= ub) {
    p0 = a; p1 = b; m0 = 0; m2 = m1; h = h0; t = uu / h0;
  } else {
    p0 = b; p1 = c; m0 = m1; m2 = 0; h = h1; t = (uu - ub) / h1;
  }
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * h * m2;
}

export function getLocalMidnight2027Ms() {
  return new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
}

export function getCountdownState(nowMs, targetMs, previewMidnight = false) {
  if (previewMidnight || nowMs >= targetMs) {
    return {
      isMidnight: true,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      padDays: '00',
      padHours: '00',
      padMinutes: '00',
      padSeconds: '00',
    };
  }
  const totalMs = Math.max(0, targetMs - nowMs);
  const totalSec = Math.floor(totalMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    isMidnight: false,
    totalMs,
    days,
    hours,
    minutes,
    seconds,
    padDays: String(days).padStart(2, '0'),
    padHours: String(hours).padStart(2, '0'),
    padMinutes: String(minutes).padStart(2, '0'),
    padSeconds: String(seconds).padStart(2, '0'),
  };
}

/**
 * Returns the UTC epoch ms corresponding to 2027-01-01 00:00:00 in the given IANA timeZone.
 */
export function getZoneMidnightUtcMs(timeZone) {
  const targetUtcAsLocal = Date.UTC(2027, 0, 1, 0, 0, 0);
  const partsFmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  // Two-pass fixed-point offset resolution handles DST transitions accurately.
  let guess = targetUtcAsLocal;
  for (let pass = 0; pass < 2; pass++) {
    const parts = partsFmt.formatToParts(new Date(guess));
    const map = {};
    for (const part of parts) {
      if (part.type !== 'literal') map[part.type] = Number(part.value);
    }
    const wallAsUtc = Date.UTC(
      map.year,
      map.month - 1,
      map.day,
      map.hour === 24 ? 0 : map.hour,
      map.minute,
      map.second,
    );
    const offset = wallAsUtc - guess;
    guess = targetUtcAsLocal - offset;
  }
  return guess;
}

export function formatUtcOffsetLabel(utcMidnightMs) {
  const offsetMin = Math.round((Date.UTC(2027, 0, 1, 0, 0, 0) - utcMidnightMs) / 60000);
  const sign = offsetMin >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMin);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return m === 0 ? `UTC${sign}${h}` : `UTC${sign}${h}:${String(m).padStart(2, '0')}`;
}

export function buildWorldTimeline(nowMs, visitorTimeZone, previewMidnight = false) {
  const tz = visitorTimeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const timeFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const dayFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const cities = WORLD_CITIES.map((city) => {
    const midnightUtcMs = getZoneMidnightUtcMs(city.timeZone);
    const entered2027 = previewMidnight || nowMs >= midnightUtcMs;
    const msDiff = midnightUtcMs - nowMs;
    return {
      ...city,
      midnightUtcMs,
      offsetLabel: formatUtcOffsetLabel(midnightUtcMs),
      localTime: timeFmt.format(new Date(midnightUtcMs)),
      localDay: dayFmt.format(new Date(midnightUtcMs)),
      entered2027,
      minutesUntil: Math.ceil(msDiff / 60000),
      isNext: false,
    };
  });

  cities.sort((a, b) => a.midnightUtcMs - b.midnightUtcMs);
  const nextCity = cities.find((c) => !c.entered2027);
  if (nextCity) nextCity.isNext = true;
  return cities;
}

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = typeof btoa === 'function'
    ? btoa(binary)
    : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str) {
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  if (typeof atob === 'function') {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  return new Uint8Array(Buffer.from(padded, 'base64'));
}

export function sanitizeField(value, maxLen = 280) {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

export function getLanguageById(id) {
  return LANGUAGES.find((l) => l.id === id) || LANGUAGES[0];
}

export function getThemeById(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

export function encodeGreetingHash(payload) {
  const to = sanitizeField(payload?.to, 60);
  const from = sanitizeField(payload?.from, 60);
  const message = sanitizeField(payload?.message, 280) || READY_MESSAGES[0];
  const lang = getLanguageById(payload?.lang).id;
  const theme = getThemeById(payload?.theme).id;
  const json = JSON.stringify({ t: to, f: from, m: message, l: lang, th: theme });
  const encoded = bytesToBase64Url(new TextEncoder().encode(json));
  return `#g=${encoded}`;
}

export function decodeGreetingHash(hashString) {
  if (typeof hashString !== 'string' || !hashString.startsWith('#g=')) {
    return null;
  }
  const token = hashString.slice(3).trim();
  if (!token || token.length > 2000) return null;
  try {
    const bytes = base64UrlToBytes(token);
    const json = new TextDecoder().decode(bytes);
    const data = JSON.parse(json);
    if (!data || typeof data !== 'object') return null;
    const to = sanitizeField(data.t, 60);
    const from = sanitizeField(data.f, 60);
    const message = sanitizeField(data.m, 280);
    if (!to && !from && !message) return null;
    return {
      to: to || 'Friend',
      from: from || 'Someone who cares',
      message: message || READY_MESSAGES[0],
      lang: getLanguageById(data.l).id,
      theme: getThemeById(data.th).id,
    };
  } catch {
    return null;
  }
}

export function buildWhatsAppCaption(shareUrl, greeting) {
  const langObj = getLanguageById(greeting?.lang);
  const to = sanitizeField(greeting?.to, 60);
  const from = sanitizeField(greeting?.from, 60);
  const message = sanitizeField(greeting?.message, 280);
  const header = to && from
    ? `A New Year 2027 wish for ${to}, from ${from}:`
    : to
      ? `A New Year 2027 wish for ${to}:`
      : 'A New Year 2027 wish for you:';
  const lines = [`${langObj.greeting} 2027`, header];
  if (message) lines.push(`"${message}"`);
  if (shareUrl) lines.push(shareUrl);
  return lines.join('\n');
}

export function buildWhatsAppUrl(shareUrl, greeting) {
  const text = buildWhatsAppCaption(shareUrl, greeting);
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function togglePromiseSelection(selectedIds, id, maxCount = 3) {
  const list = Array.isArray(selectedIds) ? [...selectedIds] : [];
  if (!PROMISES.some((p) => p.id === id)) return list;
  const idx = list.indexOf(id);
  if (idx >= 0) {
    list.splice(idx, 1);
    return list;
  }
  if (list.length >= maxCount) {
    return list;
  }
  list.push(id);
  return list;
}

export function isPreviewMidnight(searchString) {
  if (typeof searchString !== 'string') return false;
  const params = new URLSearchParams(searchString);
  return params.get('preview') === 'midnight';
}
