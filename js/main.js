/**
 * MIDNIGHT 2027 — Main application entry point (plain ES module JS).
 * Imports Lenis for smooth scroll and coordinates all 8 chapters.
 */

import Lenis from 'lenis';
import {
  LANGUAGES,
  READY_MESSAGES,
  THEMES,
  PROMISES,
  FACTS_2027,
  getLocalMidnight2027Ms,
  getCountdownState,
  buildWorldTimeline,
  getLanguageById,
  getThemeById,
  encodeGreetingHash,
  decodeGreetingHash,
  buildWhatsAppCaption,
  buildWhatsAppUrl,
  togglePromiseSelection,
  isPreviewMidnight,
} from './core.js';
import { createFireworksEngine } from './fireworks.js';
import { burnTextToSparks } from './burn.js';
import {
  renderGreetingCardBlob,
  blobToGreetingFile,
  triggerBlobDownload,
  downloadGreetingCardPng,
  downloadPromisesCardPng,
} from './cards.js';
import { createScrollChoreography } from './dive.js';

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const PREVIEW_MIDNIGHT = isPreviewMidnight(window.location.search);

const $ = (id) => document.getElementById(id);

const state = {
  greeting: {
    to: '',
    from: '',
    message: READY_MESSAGES[0],
    lang: 'en',
    theme: 'midnight',
  },
  selectedPromises: [],
  midnightTriggered: false,
  burning: false,
};

const fireworks = createFireworksEngine($('fireworksCanvas'), REDUCED_MOTION);
const choreography = createScrollChoreography(REDUCED_MOTION);

// ---------- Smooth Scroll (Lenis) — no wheel hijacking ----------
let lenis = null;
if (!REDUCED_MOTION) {
  lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.9,
    smoothWheel: true,
  });
}

function getCurrentScrollY() {
  return lenis ? lenis.scroll : window.scrollY;
}

let lastScrollY = -1;
function scrollLoop(ts) {
  if (lenis) lenis.raf(ts);
  const y = getCurrentScrollY();
  if (Math.abs(y - lastScrollY) > 0.25) {
    lastScrollY = y;
    choreography.render(y);
  }
  requestAnimationFrame(scrollLoop);
}

// Smooth anchor navigation with Lenis or native fallback
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    if (lenis) {
      lenis.scrollTo(target, { offset: 0, duration: 1.05 });
    } else {
      target.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
    }
  });
});

// ---------- Hero Entrance (forge-gate exact easing & per-element stagger) ----------
function runHeroEntrance() {
  document.body.classList.remove('pre');
  if (REDUCED_MOTION) {
    choreography.markHeroSettled();
    return;
  }

  const QOUT = 'cubic-bezier(.25,1,.5,1)';
  const COUT = 'cubic-bezier(.33,1,.68,1)';
  const LETTER_ORDER = [0, 100, 270, 200];
  const CAP_DELAYS = [730, 870, 970, 1000];

  const gateSky = $('gateSky');
  const skyL = $('skylineLeft');
  const skyR = $('skylineRight');
  const navLinks = [...document.querySelectorAll('.site-nav a')];
  const navCta = $('navCta');
  const titleInner = $('heroTitleText');
  const subInner = $('heroSubText');
  const glyphs = $('gateGlyphs');
  const vcard = $('vcard');
  const playIcon = $('play');
  const actions = $('gateActions');
  const cdPanel = $('countdownPanel');
  const letters = [...document.querySelectorAll('#gateWord i')];
  const capMis = [...document.querySelectorAll('#gateCaps .mi')];

  const anims = [];
  const run = (el, from, to, opts) => {
    if (!el || !el.animate) return;
    anims.push(el.animate([from, to], { fill: 'both', ...opts }));
  };

  run(gateSky, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }, { duration: 1350, easing: QOUT });
  run(skyR, { transform: 'translateX(45%)' }, { transform: 'translateX(0)' }, { duration: 1700, easing: QOUT });
  run(skyL, { transform: 'translateX(-45%)' }, { transform: 'translateX(0)', delay: 40 }, { duration: 1700, easing: QOUT });

  navLinks.forEach((a, i) => {
    run(a, { transform: 'translateY(-110%)' }, { transform: 'translateY(0)' }, { delay: 100 + i * 100, duration: 300, easing: COUT });
  });
  run(navCta, { opacity: 0 }, { opacity: 1 }, { delay: 530, duration: 200, easing: 'linear' });

  run(titleInner, { transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }, { delay: 390, duration: 950, easing: COUT });
  run(subInner, { transform: 'translateY(100%)' }, { transform: 'translateY(0)' }, { delay: 450, duration: 900, easing: COUT });

  run(glyphs, { opacity: 0, transform: 'translateX(10px)' }, { opacity: 1, transform: 'translateX(0)' }, { delay: 600, duration: 400, easing: COUT });
  run(vcard, { opacity: 0 }, { opacity: 1 }, { delay: 570, duration: 260, easing: 'linear' });
  run(playIcon, { opacity: 0 }, { opacity: 1 }, { delay: 970, duration: 230, easing: 'linear' });

  run(actions, { opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }, { delay: 560, duration: 480, easing: COUT });
  run(cdPanel, { opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }, { delay: 620, duration: 520, easing: COUT });

  letters.forEach((l, i) => {
    run(
      l,
      { opacity: 0, transform: 'translateY(0.06em)' },
      { opacity: 1, transform: 'translateY(0)' },
      { delay: 630 + (LETTER_ORDER[i] ?? i * 90), duration: 450, easing: COUT },
    );
  });

  capMis.forEach((m, i) => {
    run(
      m,
      { transform: 'translateY(100%)' },
      { transform: 'translateY(0)' },
      { delay: CAP_DELAYS[i] ?? 1000, duration: 220, easing: COUT },
    );
  });

  let finalized = false;
  let timerId = null;

  const finalizeHero = () => {
    if (finalized) return;
    finalized = true;
    if (timerId) clearTimeout(timerId);
    window.removeEventListener('scroll', onEarlyScroll);
    anims.forEach((a) => {
      try { a.cancel(); } catch { /* noop */ }
    });
    const resetEl = (el, clearOpacity = true) => {
      if (!el) return;
      el.style.transform = '';
      if (clearOpacity) el.style.opacity = '';
    };
    resetEl(gateSky, false);
    resetEl(skyL, false);
    resetEl(skyR, false);
    resetEl(titleInner, false);
    resetEl(subInner, false);
    resetEl(glyphs);
    resetEl(vcard);
    resetEl(playIcon);
    resetEl(navCta);
    resetEl(actions);
    resetEl(cdPanel);
    navLinks.forEach((a) => resetEl(a, false));
    capMis.forEach((m) => resetEl(m, false));
    letters.forEach((l) => { l.style.opacity = '1'; l.style.transform = ''; });
    choreography.markHeroSettled();
    choreography.render(getCurrentScrollY());
  };

  const onEarlyScroll = () => {
    if (window.scrollY > 24) finalizeHero();
  };
  window.addEventListener('scroll', onEarlyScroll, { passive: true });
  timerId = setTimeout(finalizeHero, 1850);
}

// ---------- Scroll Reveals (forge-gate scrollF exponential settle curve) ----------
function setupScrollReveals() {
  if (REDUCED_MOTION) return;
  document.body.classList.add('fg-anim');

  // Exact forge-gate curve: steady glide into exponential settle (tau = 0.232s)
  const scrollF = (t) => (t < 0.47 ? 1 - 1.506 * t : 0.293 * Math.exp(-(t - 0.47) / 0.232));
  const buildScrollKF = (distancePx, durationSec, samples = 36) => {
    const kf = [];
    for (let k = 0; k <= samples; k++) {
      const frac = k / samples;
      const t = frac * durationSec;
      const f = k === samples ? 0 : Math.max(0, scrollF(t));
      const opacity = k === 0 ? 0 : Math.min(1, frac * 3.8);
      kf.push({
        offset: frac,
        opacity: Number(opacity.toFixed(3)),
        transform: `translate3d(0, ${(f * distancePx).toFixed(1)}px, 0)`,
      });
    }
    return kf;
  };

  const revealWithLag = (el, lagMs, distancePx = 56, durationMs = 1150) => {
    if (!el || el.dataset.fgRevealed) return;
    el.dataset.fgRevealed = '1';
    el.classList.add('is-revealed');
    if (el.animate) {
      el.animate(buildScrollKF(distancePx, durationMs / 1000), {
        delay: lagMs,
        duration: durationMs,
        easing: 'linear',
        fill: 'backwards',
      });
    }
  };

  // Editorial #overview section (forge-gate S2_LAG choreography)
  const overview = $('overview');
  if (overview) {
    const title = $('overviewTitle');
    const body = $('overviewBody');
    const arrow = $('overviewArrow');
    const cards = [...overview.querySelectorAll('.overview-card')];
    const s2Items = [
      [title, 0, 74],
      [body, 100, 74],
      [arrow, 100, 74],
      [cards[0], 0, 96],
      [cards[1], 150, 96],
      [cards[2], 300, 96],
    ];
    let s2Done = false;
    const triggerS2 = () => {
      if (s2Done) return;
      s2Done = true;
      s2Items.forEach(([el, lag, dist]) => revealWithLag(el, lag, dist, 1250));
    };

    if ('IntersectionObserver' in window) {
      const s2Observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            triggerS2();
            s2Observer.disconnect();
          }
        },
        { threshold: 0.14, rootMargin: '0px 0px -40px 0px' },
      );
      s2Observer.observe(overview);
    } else {
      triggerS2();
    }

    // Immediate reveal if already scrolled past on load/anchor jump
    const rect = overview.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) triggerS2();
  }

  // Chapters 3-8 staggered settle reveals
  const revealTargets = [...document.querySelectorAll('[data-fg-reveal]')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealWithLag(entry.target, 0, 42, 950);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' },
    );
    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        revealWithLag(el, 0, 0, 400);
      } else {
        observer.observe(el);
      }
    });
  } else {
    revealTargets.forEach((el) => revealWithLag(el, 0, 0, 300));
  }
}

// ---------- Loopstack-inspired Wish Reveal & Subtle Glass Cursor ----------
function setupWishStage() {
  const wish = $('gateWish');
  const wishTitle = $('wishTitle');
  const wordmark = $('wishWordmark');
  if (!wish) return;

  // Word-by-word masked blur reveal (safe DOM cloning, preserves <em> and <br>)
  if (wishTitle && !wishTitle.dataset.split) {
    wishTitle.dataset.split = '1';
    const rawNodes = [...wishTitle.childNodes];
    wishTitle.textContent = '';
    let wordIndex = 0;

    const appendWrappedWords = (text, italic = false) => {
      text.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          wishTitle.appendChild(document.createTextNode(' '));
          return;
        }
        const wrapper = document.createElement('span');
        wrapper.className = 'word-wrapper';
        const inner = document.createElement(italic ? 'em' : 'span');
        inner.className = 'word-inner';
        inner.textContent = part;
        inner.style.animationDelay = `${(wordIndex * 0.085).toFixed(3)}s`;
        wordIndex++;
        wrapper.appendChild(inner);
        wishTitle.appendChild(wrapper);
      });
    };

    rawNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        appendWrappedWords(node.textContent || '', false);
      } else if (node.nodeName === 'BR') {
        wishTitle.appendChild(document.createElement('br'));
      } else if (node.nodeName === 'EM') {
        appendWrappedWords(node.textContent || '', true);
      }
    });
  }

  // Letter-by-letter horizontal mask blur reveal for monumental wordmark
  if (wordmark && !wordmark.dataset.split) {
    wordmark.dataset.split = '1';
    const text = (wordmark.textContent || '').trim();
    wordmark.textContent = '';
    [...text].forEach((char, idx) => {
      const wrapper = document.createElement('span');
      wrapper.className = 'letter-wrapper';
      const inner = document.createElement('span');
      inner.className = 'letter-inner';
      inner.textContent = char === ' ' ? '\u00A0' : char;
      inner.style.animationDelay = `${(idx * 0.065).toFixed(3)}s`;
      wrapper.appendChild(inner);
      wordmark.appendChild(wrapper);
    });
  }

  // Subtle LERP glass cursor pill (fine-pointer desktop hovering inside #gateWish only)
  const glassCard = $('glassCursor');
  const cursorRing = $('cursorRing');
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (!REDUCED_MOTION && isFinePointer && glassCard && cursorRing) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cardX = mouseX;
    let cardY = mouseY;
    let scale = 0;
    let targetScale = 0;
    let insideWish = false;
    let overInteractive = false;
    let initialized = false;

    const refreshBounds = (hitTarget) => {
      if (!initialized) return;
      const rect = wish.getBoundingClientRect();
      insideWish =
        mouseX >= rect.left &&
        mouseX <= rect.right &&
        mouseY >= rect.top &&
        mouseY <= rect.bottom;
      if (hitTarget !== undefined) {
        overInteractive = Boolean(hitTarget && hitTarget.closest && hitTarget.closest('a, button'));
      } else if (!insideWish) {
        overInteractive = false;
      }
      const interactiveWish = wish.classList.contains('is-interactive');
      const showCursor = insideWish && interactiveWish && !overInteractive;
      targetScale = showCursor ? 1 : 0;
      cursorRing.classList.toggle('expanded', insideWish && interactiveWish && overInteractive);
    };

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!initialized) {
        cardX = mouseX;
        cardY = mouseY;
        initialized = true;
      }
      refreshBounds(e.target);
    }, { passive: true });

    window.addEventListener('scroll', () => {
      if (!initialized) return;
      const el = document.elementFromPoint(mouseX, mouseY);
      refreshBounds(el);
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      insideWish = false;
      overInteractive = false;
      targetScale = 0;
      cursorRing.classList.remove('expanded');
    });

    const tickCursor = () => {
      if (initialized) {
        const interactiveWish = wish.classList.contains('is-interactive');
        if (!interactiveWish || !insideWish) targetScale = 0;
      }
      cardX += (mouseX - cardX) * 0.09;
      cardY += (mouseY - cardY) * 0.09;
      scale += (targetScale - scale) * 0.16;
      const visible = scale > 0.025;
      glassCard.classList.toggle('active', visible);
      cursorRing.classList.toggle('active', visible);
      const ringScale = cursorRing.classList.contains('expanded') ? scale * 1.45 : scale;
      glassCard.style.transform = `translate3d(${cardX.toFixed(1)}px, ${cardY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      cursorRing.style.transform = `translate3d(${mouseX.toFixed(1)}px, ${mouseY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;
      requestAnimationFrame(tickCursor);
    };
    requestAnimationFrame(tickCursor);
  }
}

// ---------- Chapter 1 & 8: Live Countdown & Midnight Switch ----------
const targetMidnightMs = getLocalMidnight2027Ms();
const cdEls = {
  days: $('cdDays'),
  hours: $('cdHours'),
  minutes: $('cdMinutes'),
  seconds: $('cdSeconds'),
};
const prevDigits = { days: '', hours: '', minutes: '', seconds: '' };

function updateDigit(key, value) {
  const el = cdEls[key];
  if (!el || prevDigits[key] === value) return;
  prevDigits[key] = value;
  el.textContent = value;
  if (!REDUCED_MOTION) {
    el.classList.remove('vapor-swap');
    // Force reflow solely for discrete 1Hz digit swap animation.
    void el.offsetWidth;
    el.classList.add('vapor-swap');
  }
}

function activateMidnightMode() {
  if (state.midnightTriggered) return;
  state.midnightTriggered = true;
  document.body.dataset.state = 'midnight';

  const cdGrid = $('countdownGrid');
  const cdLabel = $('countdownLabel');
  const cdMidnight = $('countdownMidnightMsg');
  const finaleHeading = $('finaleHeading');
  const finaleSub = $('finaleSub');

  if (cdGrid) cdGrid.hidden = true;
  if (cdLabel) cdLabel.textContent = 'It is here';
  if (cdMidnight) cdMidnight.hidden = false;
  if (finaleHeading) finaleHeading.textContent = 'Happy New Year 2027';
  if (finaleSub) finaleSub.textContent = 'Tap anywhere to light the sky. Wishing you warmth, peace, and good company in 2027.';

  fireworks.setAmbient(true);
  fireworks.launchBurstCluster(4);
}

function tickCountdown() {
  const cd = getCountdownState(Date.now(), targetMidnightMs, PREVIEW_MIDNIGHT);
  if (cd.isMidnight) {
    activateMidnightMode();
    return;
  }
  updateDigit('days', cd.padDays);
  updateDigit('hours', cd.padHours);
  updateDigit('minutes', cd.padMinutes);
  updateDigit('seconds', cd.padSeconds);
}

// ---------- Chapter 3: Leave it in 2026 ----------
function setupBurnChapter() {
  const form = $('burnForm');
  const input = $('worryInput');
  const btn = $('releaseBtn');
  const canvas = $('burnCanvas');
  const feedback = $('burnFeedback');
  if (!form || !input || !btn || !canvas || !feedback) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.burning) return;
    const text = input.value.trim();
    if (!text) {
      feedback.hidden = false;
      feedback.textContent = 'Write one short thought to release first.';
      input.focus();
      return;
    }

    state.burning = true;
    btn.disabled = true;
    feedback.hidden = true;
    form.classList.add('is-burning');

    await burnTextToSparks(canvas, text, REDUCED_MOTION);

    input.value = '';
    form.classList.remove('is-burning');
    btn.disabled = false;
    state.burning = false;
    feedback.hidden = false;
    feedback.textContent = 'Released. Carried away with 2026.';
  });
}

// ---------- Chapter 4: Midnight Travels the World ----------
function renderWorldTimeline() {
  const list = $('worldTimelineList');
  const tzLabel = $('visitorTzLabel');
  const summary = $('timelineSummary');
  if (!list) return;

  const visitorTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  if (tzLabel) tzLabel.textContent = visitorTz.replace(/_/g, ' ');

  const cities = buildWorldTimeline(Date.now(), visitorTz, PREVIEW_MIDNIGHT);
  const enteredCount = cities.filter((c) => c.entered2027).length;
  if (summary) {
    if (enteredCount === cities.length) {
      summary.textContent = 'All 12 cities have entered 2027';
    } else if (enteredCount > 0) {
      summary.textContent = `${enteredCount} of 12 cities in 2027`;
    } else {
      const next = cities[0];
      summary.textContent = `First midnight: ${next.name} · ${next.localTime}`;
    }
  }

  list.textContent = '';
  for (const city of cities) {
    const li = document.createElement('li');
    li.className = 'city-node';
    if (city.entered2027) li.classList.add('is-entered');
    else if (city.isNext) li.classList.add('is-next');

    const topMeta = document.createElement('div');
    topMeta.className = 'city-top-meta';
    const offSpan = document.createElement('span');
    offSpan.textContent = city.offsetLabel;
    const statusSpan = document.createElement('span');
    statusSpan.className = 'city-status-text';
    statusSpan.textContent = city.entered2027 ? 'In 2027' : city.isNext ? 'Next up' : 'Waiting';
    topMeta.append(offSpan, statusSpan);

    const nameEl = document.createElement('h3');
    nameEl.className = 'city-name';
    nameEl.textContent = city.name;

    const timeEl = document.createElement('p');
    timeEl.className = 'city-time';
    timeEl.textContent = city.localTime;

    const dayEl = document.createElement('p');
    dayEl.className = 'city-day';
    dayEl.textContent = city.localDay;

    li.append(topMeta, nameEl, timeEl, dayEl);
    list.appendChild(li);
  }
}

// ---------- Chapter 5: What 2027 Holds ----------
function renderFacts() {
  const grid = $('factsGrid');
  if (!grid) return;
  grid.textContent = '';

  for (const fact of FACTS_2027) {
    const card = document.createElement('article');
    card.className = 'fact-card';
    card.dataset.accent = fact.accent;
    card.dataset.artSlot = fact.slot;

    const meta = document.createElement('p');
    meta.className = 'fact-meta';
    meta.textContent = `${fact.index} · ${fact.date}`;

    const content = document.createElement('div');
    const title = document.createElement('h3');
    title.className = 'fact-title';
    title.textContent = fact.title;

    const body = document.createElement('p');
    body.className = 'fact-body';
    body.textContent = fact.body;

    content.append(title, body);
    card.append(meta, content);
    grid.appendChild(card);
  }
}

// ---------- Chapter 6: Send a Greeting (strictly textContent for user text) ----------
function applyCardSurface(cardEl, els, greeting) {
  if (!cardEl) return;
  const lang = getLanguageById(greeting.lang);
  const theme = getThemeById(greeting.theme);

  cardEl.style.setProperty('--gc-bg', theme.bg);
  cardEl.style.setProperty('--gc-bg2', theme.bg2);
  cardEl.style.setProperty('--gc-accent', theme.accent);
  cardEl.style.setProperty('--gc-secondary', theme.secondary);
  cardEl.style.setProperty('--gc-text', theme.text);
  cardEl.style.setProperty('--gc-muted', theme.muted);
  cardEl.style.setProperty('--gc-border', theme.border);

  if (els.salutation) {
    els.salutation.textContent = lang.greeting;
    els.salutation.dir = lang.dir;
    els.salutation.lang = lang.lang;
    els.salutation.className = `gc-salutation ${lang.fontClass}`;
  }
  if (els.to) {
    els.to.textContent = greeting.to ? `For ${greeting.to}` : 'For someone special';
  }
  if (els.message) {
    const msg = greeting.message || READY_MESSAGES[0];
    const hasArabic = /[\u0600-\u06FF]/.test(msg);
    els.message.textContent = msg;
    els.message.dir = hasArabic ? 'rtl' : 'ltr';
    els.message.className = `gc-message ${hasArabic ? 'script-arabic' : lang.id === 'ar' ? '' : lang.fontClass}`;
  }
  if (els.from) {
    els.from.textContent = greeting.from ? `— ${greeting.from}` : '— With warm wishes';
  }
}

let currentShareUrl = '';
let cachedCardKey = '';
let cachedCardBlob = null;
let cachedThumbUrl = '';
let cardCacheTimer = null;

function getGreetingCacheKey(greeting) {
  return JSON.stringify([greeting.to, greeting.from, greeting.message, greeting.lang, greeting.theme]);
}

function setFallbackThumb(blob) {
  const thumb = $('waFallbackThumb');
  if (!thumb || !blob) return;
  if (cachedThumbUrl) URL.revokeObjectURL(cachedThumbUrl);
  cachedThumbUrl = URL.createObjectURL(blob);
  thumb.src = cachedThumbUrl;
}

async function ensureGreetingCardBlob() {
  const key = getGreetingCacheKey(state.greeting);
  if (cachedCardBlob && cachedCardKey === key) {
    return cachedCardBlob;
  }
  const blob = await renderGreetingCardBlob(state.greeting);
  if (blob) {
    cachedCardBlob = blob;
    cachedCardKey = key;
    setFallbackThumb(blob);
  }
  return blob;
}

function scheduleCardPreRender() {
  if (cardCacheTimer) clearTimeout(cardCacheTimer);
  cardCacheTimer = setTimeout(() => {
    void ensureGreetingCardBlob();
  }, 240);
}

async function copyCardImageToClipboard(blob) {
  if (!blob || !navigator.clipboard || typeof navigator.clipboard.write !== 'function' || typeof ClipboardItem !== 'function') {
    return false;
  }
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}

function isMobileOrTablet() {
  const ua = navigator.userAgent || '';
  const isAppleTablet = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  return isAppleTablet || /Android|iPad|iPhone|iPod|Mobile|Tablet|Silk|Kindle|webOS|BlackBerry/i.test(ua);
}

const IS_MOBILE_OR_TABLET = isMobileOrTablet();

function buildWhatsAppDesktopUrl(caption) {
  return `whatsapp://send?text=${encodeURIComponent(caption)}`;
}

function buildWhatsAppWebUrl(caption) {
  return `https://web.whatsapp.com/send?text=${encodeURIComponent(caption)}`;
}

function getPasteShortcutHint() {
  const isApple = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  return isApple ? 'Cmd+V' : 'Ctrl+V';
}

function updateGreetingOutput() {
  applyCardSurface(
    $('liveGreetingCard'),
    {
      salutation: $('previewSalutation'),
      to: $('previewTo'),
      message: $('previewMessage'),
      from: $('previewFrom'),
    },
    state.greeting,
  );

  const countEl = $('msgCharCount');
  if (countEl) countEl.textContent = String((state.greeting.message || '').length);

  const hash = encodeGreetingHash(state.greeting);
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const shareUrl = `${baseUrl}${hash}`;
  currentShareUrl = shareUrl;

  const waFallbackLink = $('openWhatsAppLink');
  if (waFallbackLink) waFallbackLink.href = buildWhatsAppUrl(shareUrl, state.greeting);

  const waWebFallback = $('whatsAppWebFallback');
  if (waWebFallback) {
    waWebFallback.href = buildWhatsAppWebUrl(buildWhatsAppCaption(shareUrl, state.greeting));
    waWebFallback.hidden = IS_MOBILE_OR_TABLET;
  }

  scheduleCardPreRender();
}

function setupGreetingMaker() {
  const toInput = $('greetTo');
  const fromInput = $('greetFrom');
  const msgInput = $('greetMessage');
  const langContainer = $('langSelector');
  const themeContainer = $('themeSelector');
  const presetContainer = $('presetMessages');
  const waBtn = $('whatsappShareBtn');
  const waFallbackBox = $('whatsappFallbackBox');
  const waFallbackText = $('waFallbackText');
  const copyImageAgainBtn = $('copyImageAgainBtn');
  const copyBtn = $('copyLinkBtn');
  const downloadBtn = $('downloadGreetingBtn');
  const feedback = $('shareFeedback');

  if (msgInput) msgInput.value = state.greeting.message;

  // Language selector
  if (langContainer) {
    langContainer.textContent = '';
    LANGUAGES.forEach((lang) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-btn ${lang.fontClass}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(state.greeting.lang === lang.id));
      btn.dir = lang.dir;
      btn.lang = lang.lang;
      btn.textContent = lang.greeting;
      if (state.greeting.lang === lang.id) btn.classList.add('is-active');

      btn.addEventListener('click', () => {
        state.greeting.lang = lang.id;
        langContainer.querySelectorAll('.choice-btn').forEach((b, i) => {
          const active = LANGUAGES[i].id === lang.id;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-checked', String(active));
        });
        updateGreetingOutput();
      });
      langContainer.appendChild(btn);
    });
  }

  // Theme selector
  if (themeContainer) {
    themeContainer.textContent = '';
    THEMES.forEach((theme) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-btn';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(state.greeting.theme === theme.id));
      if (state.greeting.theme === theme.id) btn.classList.add('is-active');

      const swatch = document.createElement('span');
      swatch.className = 'theme-swatch';
      swatch.style.background = `linear-gradient(135deg, ${theme.bg}, ${theme.accent})`;
      const label = document.createElement('span');
      label.textContent = theme.label;

      btn.append(swatch, label);
      btn.addEventListener('click', () => {
        state.greeting.theme = theme.id;
        themeContainer.querySelectorAll('.theme-btn').forEach((b, i) => {
          const active = THEMES[i].id === theme.id;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-checked', String(active));
        });
        updateGreetingOutput();
      });
      themeContainer.appendChild(btn);
    });
  }

  // Ready-made messages
  const syncPresetActive = () => {
    if (!presetContainer) return;
    presetContainer.querySelectorAll('.preset-btn').forEach((b, i) => {
      b.classList.toggle('is-active', READY_MESSAGES[i] === state.greeting.message);
    });
  };

  if (presetContainer) {
    presetContainer.textContent = '';
    READY_MESSAGES.forEach((msg) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.textContent = msg;
      btn.addEventListener('click', () => {
        state.greeting.message = msg;
        if (msgInput) msgInput.value = msg;
        syncPresetActive();
        updateGreetingOutput();
      });
      presetContainer.appendChild(btn);
    });
    syncPresetActive();
  }

  if (toInput) {
    toInput.addEventListener('input', () => {
      state.greeting.to = toInput.value;
      updateGreetingOutput();
    });
  }
  if (fromInput) {
    fromInput.addEventListener('input', () => {
      state.greeting.from = fromInput.value;
      updateGreetingOutput();
    });
  }
  if (msgInput) {
    msgInput.addEventListener('input', () => {
      state.greeting.message = msgInput.value;
      syncPresetActive();
      updateGreetingOutput();
    });
  }

  if (waBtn) {
    waBtn.addEventListener('click', async () => {
      const shareUrl = currentShareUrl || window.location.href;
      const caption = buildWhatsAppCaption(shareUrl, state.greeting);

      // Desktop/laptop: open the WhatsApp desktop app directly with text + link only.
      // Must stay synchronous so the custom protocol launch keeps the user gesture.
      if (!IS_MOBILE_OR_TABLET) {
        const waWebFallback = $('whatsAppWebFallback');
        if (waWebFallback) {
          waWebFallback.href = buildWhatsAppWebUrl(caption);
          waWebFallback.hidden = false;
        }
        window.location.href = buildWhatsAppDesktopUrl(caption);
        return;
      }

      waBtn.disabled = true;
      const originalLabel = waBtn.textContent;
      waBtn.textContent = 'Preparing card image...';
      if (feedback) feedback.textContent = '';

      // Prefer pre-rendered card blob so mobile native share keeps user activation
      const key = getGreetingCacheKey(state.greeting);
      let blob = cachedCardBlob && cachedCardKey === key ? cachedCardBlob : null;
      let file = blob ? blobToGreetingFile(blob) : null;

      if (file && navigator.share && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Happy New Year 2027', text: caption });
          if (feedback) feedback.textContent = 'Shared your 2027 card image.';
          waBtn.disabled = false;
          waBtn.textContent = originalLabel;
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') {
            waBtn.disabled = false;
            waBtn.textContent = originalLabel;
            return;
          }
        }
      }

      if (!blob) {
        blob = await ensureGreetingCardBlob();
        file = blobToGreetingFile(blob);
      }

      // Retry native share if blob just finished rendering (supported on Android Chrome)
      if (file && navigator.share && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Happy New Year 2027', text: caption });
          if (feedback) feedback.textContent = 'Shared your 2027 card image.';
          waBtn.disabled = false;
          waBtn.textContent = originalLabel;
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') {
            waBtn.disabled = false;
            waBtn.textContent = originalLabel;
            return;
          }
        }
      }

      // Desktop fallback: WhatsApp URL links cannot attach files directly, so copy the PNG image
      // to clipboard for instant Ctrl+V / Cmd+V in WhatsApp Web, or auto-download as backup.
      const copied = await copyCardImageToClipboard(blob);
      let downloaded = false;
      if (!copied && blob) {
        downloaded = triggerBlobDownload(blob, 'midnight-2027-greeting.png');
      }
      if (waFallbackBox) {
        waFallbackBox.hidden = false;
        waFallbackBox.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'nearest' });
      }
      if (waFallbackText) {
        waFallbackText.textContent = copied
          ? `Card image copied. Tap Open WhatsApp below and press ${getPasteShortcutHint()} to send the picture.`
          : downloaded
            ? 'Card image downloaded. Tap Open WhatsApp below and attach the saved PNG image.'
            : 'Tap Download PNG above, then open WhatsApp below to attach your card image.';
      }
      waBtn.disabled = false;
      waBtn.textContent = originalLabel;
    });
  }

  if (copyImageAgainBtn) {
    copyImageAgainBtn.addEventListener('click', async () => {
      const blob = await ensureGreetingCardBlob();
      const ok = await copyCardImageToClipboard(blob);
      if (feedback) {
        feedback.textContent = ok
          ? `Card image copied. Press ${getPasteShortcutHint()} in WhatsApp to paste it.`
          : 'Your browser blocked image copy — use Download PNG instead.';
      }
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const url = currentShareUrl || window.location.href;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
        } else {
          const area = document.createElement('textarea');
          area.value = url;
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          area.remove();
        }
        if (feedback) feedback.textContent = 'Link copied. Paste it anywhere to share.';
      } catch {
        if (feedback) feedback.textContent = 'Your browser blocked copy. Try again, or share on WhatsApp.';
      }
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', async () => {
      downloadBtn.disabled = true;
      if (feedback) feedback.textContent = 'Preparing your PNG card...';
      const blob = await ensureGreetingCardBlob();
      const ok = await downloadGreetingCardPng(state.greeting, blob);
      downloadBtn.disabled = false;
      if (feedback) feedback.textContent = ok ? 'PNG card downloaded.' : 'Could not create PNG on this browser.';
    });
  }

  updateGreetingOutput();
}

// ---------- Chapter 7: My 2027 Promise ----------
function setupPromises() {
  const grid = $('promisesGrid');
  const countEl = $('promiseCount');
  const downloadBtn = $('downloadPromisesBtn');
  const feedback = $('promiseFeedback');
  if (!grid || !countEl || !downloadBtn) return;

  function render() {
    grid.textContent = '';
    const count = state.selectedPromises.length;
    countEl.textContent = `${count} of 3 chosen`;
    downloadBtn.disabled = count === 0;

    PROMISES.forEach((p) => {
      const selected = state.selectedPromises.includes(p.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'promise-card';
      btn.setAttribute('aria-pressed', String(selected));
      if (selected) btn.classList.add('is-selected');

      const top = document.createElement('div');
      top.className = 'promise-card-top';
      const title = document.createElement('span');
      title.className = 'promise-card-title';
      title.textContent = p.title;
      const status = document.createElement('span');
      status.className = 'promise-card-state';
      status.textContent = selected ? 'Chosen' : 'Select';
      top.append(title, status);

      const line = document.createElement('p');
      line.className = 'promise-card-line';
      line.textContent = p.line;

      btn.append(top, line);
      btn.addEventListener('click', () => {
        const before = state.selectedPromises.length;
        state.selectedPromises = togglePromiseSelection(state.selectedPromises, p.id, 3);
        if (feedback) {
          if (!selected && before >= 3) {
            feedback.textContent = 'You can choose up to 3 promises. Deselect one to swap.';
          } else {
            feedback.textContent = '';
          }
        }
        render();
      });

      grid.appendChild(btn);
    });
  }

  downloadBtn.addEventListener('click', async () => {
    downloadBtn.disabled = true;
    if (feedback) feedback.textContent = 'Creating your 2027 promise card...';
    const ok = await downloadPromisesCardPng(state.selectedPromises);
    downloadBtn.disabled = state.selectedPromises.length === 0;
    if (feedback) feedback.textContent = ok ? 'Promise card downloaded.' : 'Could not create PNG on this browser.';
  });

  render();
}

// ---------- Chapter 8: Finale Fireworks & Sound Toggle ----------
function setupFinale() {
  const finale = $('finale');
  const launchBtn = $('launchFinaleBtn');
  const soundBtn = $('soundToggleBtn');

  if (finale) {
    finale.addEventListener('click', (e) => {
      if (e.target.closest('button, a')) return;
      fireworks.launchAt(e.clientX, e.clientY, true);
    });
  }

  if (launchBtn) {
    launchBtn.addEventListener('click', () => {
      fireworks.launchBurstCluster(4);
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const next = !fireworks.isSoundEnabled();
      fireworks.setSoundEnabled(next);
      soundBtn.setAttribute('aria-pressed', String(next));
      soundBtn.textContent = next ? 'Sound: On' : 'Sound: Off';
      if (next) fireworks.launchAt(window.innerWidth * 0.5, window.innerHeight * 0.3, true);
    });
  }
}

// ---------- Greeting-Link Arrival Envelope Overlay ----------
function setupArrivalOverlay() {
  const decoded = decodeGreetingHash(window.location.hash);
  if (!decoded) return;

  const overlay = $('arrivalOverlay');
  const heading = $('arrivalHeading');
  const openBtn = $('openEnvelopeBtn');
  const cardWrap = $('arrivalCardWrap');
  const sendBackBtn = $('sendOneBackBtn');
  const exploreBtn = $('exploreJourneyBtn');

  if (!overlay || !heading || !openBtn || !cardWrap) return;

  heading.textContent = `A wish for ${decoded.to}, from ${decoded.from}`;
  applyCardSurface(
    $('arrivalCard'),
    {
      salutation: $('arrivalCardSalutation'),
      to: $('arrivalCardTo'),
      message: $('arrivalCardMessage'),
      from: $('arrivalCardFrom'),
    },
    decoded,
  );

  overlay.hidden = false;
  document.body.classList.add('overlay-open');
  document.body.dataset.state = 'arrival';
  if (lenis) lenis.stop();

  function closeOverlay(scrollToGreeting = false) {
    overlay.hidden = true;
    document.body.classList.remove('overlay-open');
    document.body.dataset.state = state.midnightTriggered ? 'midnight' : 'countdown';
    if (lenis) lenis.start();
    if (scrollToGreeting) {
      const target = $('greeting');
      if (target) {
        if (lenis) lenis.scrollTo(target, { duration: 0.9 });
        else target.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
      }
    }
  }

  openBtn.addEventListener('click', () => {
    openBtn.classList.add('is-opening');
    openBtn.disabled = true;
    fireworks.launchBurstCluster(5);
    setTimeout(() => {
      openBtn.hidden = true;
      overlay.classList.add('is-opened');
      cardWrap.hidden = false;
    }, REDUCED_MOTION ? 0 : 520);
  });

  if (sendBackBtn) {
    sendBackBtn.addEventListener('click', () => {
      // Pre-fill reply names (swap To/From) cleanly
      state.greeting.to = decoded.from;
      state.greeting.from = decoded.to;
      const toInput = $('greetTo');
      const fromInput = $('greetFrom');
      if (toInput) toInput.value = state.greeting.to;
      if (fromInput) fromInput.value = state.greeting.from;
      updateGreetingOutput();
      closeOverlay(true);
    });
  }

  if (exploreBtn) {
    exploreBtn.addEventListener('click', () => closeOverlay(false));
  }
}

// ---------- Boot ----------
function init() {
  renderWorldTimeline();
  renderFacts();
  setupBurnChapter();
  setupGreetingMaker();
  setupPromises();
  setupFinale();
  tickCountdown();
  setupArrivalOverlay();

  setInterval(tickCountdown, 1000);
  setInterval(renderWorldTimeline, 30000);

  window.addEventListener('resize', () => {
    choreography.measure();
    lastScrollY = -1;
    choreography.render(getCurrentScrollY());
  });

  requestAnimationFrame(runHeroEntrance);
  setupScrollReveals();
  setupWishStage();
  choreography.measure();
  choreography.render(0);
  requestAnimationFrame(scrollLoop);
}

init();
