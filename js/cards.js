/**
 * MIDNIGHT 2027 — Downloadable PNG card renderers (pure Canvas 2D).
 * Supports multilingual scripts including Arabic RTL.
 */

import { getLanguageById, getThemeById, PROMISES, sanitizeField, READY_MESSAGES } from './core.js';

function wrapLines(ctx, text, maxWidth, maxLines = 8) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length >= maxLines - 1) break;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function triggerBlobDownload(blob, filename) {
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

function triggerDownload(canvas, filename) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(triggerBlobDownload(blob, filename));
    }, 'image/png');
  });
}

function pickCanvasFont(langId, weight, size) {
  if (langId === 'hi') return `${weight} ${size}px "Noto Sans Devanagari", "Onest", sans-serif`;
  if (langId === 'ta') return `${weight} ${size}px "Noto Sans Tamil", "Onest", sans-serif`;
  if (langId === 'zh') return `${weight} ${size}px "Noto Sans SC", "Onest", sans-serif`;
  if (langId === 'ar') return `${weight} ${size}px "Noto Naskh Arabic", "Onest", sans-serif`;
  return `${weight} ${size}px "Archivo", "Onest", sans-serif`;
}

export async function renderGreetingCardBlob(payload) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const lang = getLanguageById(payload?.lang);
  const theme = getThemeById(payload?.theme);
  const to = sanitizeField(payload?.to, 60);
  const from = sanitizeField(payload?.from, 60);
  const message = sanitizeField(payload?.message, 280) || READY_MESSAGES[0];

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Theme background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, theme.bg);
  bg.addColorStop(1, theme.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft warm accent glow
  const glow = ctx.createRadialGradient(W * 0.82, H * 0.16, 20, W * 0.82, H * 0.16, 480);
  glow.addColorStop(0, theme.id === 'dawn' ? 'rgba(158, 84, 43, 0.22)' : 'rgba(242, 200, 121, 0.28)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const glowLow = ctx.createRadialGradient(W * 0.18, H * 0.88, 12, W * 0.18, H * 0.88, 360);
  glowLow.addColorStop(0, theme.id === 'dawn' ? 'rgba(20, 24, 42, 0.08)' : 'rgba(197, 121, 75, 0.20)');
  glowLow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowLow;
  ctx.fillRect(0, 0, W, H);

  // Quiet hairline frame with inset corner accents
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  const c = 28;
  const drawCorner = (x, y, dx, dy) => {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * c);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * c, y);
    ctx.stroke();
  };
  drawCorner(56, 56, 1, 1);
  drawCorner(W - 56, 56, -1, 1);
  drawCorner(56, H - 56, 1, -1);
  drawCorner(W - 56, H - 56, -1, -1);

  // Subtle decorative star dust
  ctx.fillStyle = theme.accent;
  const stars = [[180, 190, 2.2], [900, 240, 2.6], [260, 1140, 2.2], [860, 1080, 2.4], [540, 130, 1.8], [160, 680, 1.6], [920, 640, 1.8]];
  for (const [sx, sy, sr] of stars) {
    ctx.globalAlpha = 0.48;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Header
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.accent;
  ctx.font = '600 28px "Jost", sans-serif';
  ctx.fillText('MIDNIGHT 2027', W / 2, 168);

  // Year anchor
  ctx.font = '700 136px "Archivo", sans-serif';
  ctx.fillText('2027', W / 2, 336);

  // Salutation in chosen language / direction
  ctx.direction = lang.dir;
  ctx.fillStyle = theme.accent;
  ctx.font = pickCanvasFont(lang.id, 600, lang.id === 'ta' ? 48 : 58);
  const salLines = wrapLines(ctx, lang.greeting, W - 200, 2);
  let y = 472;
  for (const line of salLines) {
    ctx.fillText(line, W / 2, y);
    y += 76;
  }

  // To line
  ctx.direction = 'ltr';
  if (to) {
    ctx.fillStyle = theme.muted;
    ctx.font = '500 32px "Onest", sans-serif';
    ctx.fillText(`For ${to}`, W / 2, y + 36);
    y += 96;
  } else {
    y += 40;
  }

  // Thin divider
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 70, y);
  ctx.lineTo(W / 2 + 70, y);
  ctx.stroke();
  y += 88;

  // Message body (supports RTL Arabic automatically if message is Arabic)
  const hasArabic = /[\u0600-\u06FF]/.test(message);
  ctx.direction = hasArabic ? 'rtl' : lang.dir;
  ctx.fillStyle = theme.text;
  ctx.font = pickCanvasFont(hasArabic ? 'ar' : lang.id, 400, 44);
  const msgLines = wrapLines(ctx, message, W - 220, 7);
  for (const line of msgLines) {
    ctx.fillText(line, W / 2, y);
    y += 66;
  }

  // From line
  ctx.direction = 'ltr';
  if (from) {
    ctx.fillStyle = theme.accent;
    ctx.font = '600 34px "Onest", sans-serif';
    ctx.fillText(`— ${from}`, W / 2, H - 180);
  }

  ctx.fillStyle = theme.muted;
  ctx.font = '400 22px "Jost", sans-serif';
  ctx.fillText('A new sky is about to open.', W / 2, H - 108);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export function blobToGreetingFile(blob) {
  if (!blob || typeof File !== 'function') return null;
  return new File([blob], 'happy-new-year-2027.png', { type: 'image/png' });
}

export async function downloadGreetingCardPng(payload, existingBlob = null) {
  const blob = existingBlob || await renderGreetingCardBlob(payload);
  return triggerBlobDownload(blob, 'midnight-2027-greeting.png');
}

export async function downloadPromisesCardPng(selectedIds) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  const chosen = PROMISES.filter((p) => selectedIds.includes(p.id)).slice(0, 3);
  if (chosen.length === 0) return false;

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0E1024');
  bg.addColorStop(0.65, '#1B1A33');
  bg.addColorStop(1, '#33201C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(242, 200, 121, 0.34)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F2C879';
  ctx.font = '600 24px "Jost", sans-serif';
  ctx.fillText('MY 2027 PROMISES', W / 2, 168);

  ctx.fillStyle = '#EDE3DA';
  ctx.font = '700 84px "Archivo", sans-serif';
  ctx.fillText('2027', W / 2, 274);

  const cardH = chosen.length === 1 ? 300 : chosen.length === 2 ? 270 : 228;
  const gap = 36;
  const totalH = chosen.length * cardH + (chosen.length - 1) * gap;
  let y = Math.round((H - totalH) / 2 + 80);

  chosen.forEach((item, idx) => {
    ctx.fillStyle = 'rgba(237, 227, 218, 0.06)';
    ctx.strokeStyle = 'rgba(242, 200, 121, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(120, y, W - 240, cardH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#F2C879';
    ctx.font = '500 22px "Jost", sans-serif';
    ctx.fillText(`0${idx + 1}`, 168, y + 60);

    ctx.fillStyle = '#EDE3DA';
    ctx.font = '600 44px "Archivo", sans-serif';
    ctx.fillText(item.title, 168, y + 114);

    ctx.fillStyle = 'rgba(237, 227, 218, 0.84)';
    ctx.font = '400 28px "Onest", sans-serif';
    const lines = wrapLines(ctx, item.line, W - 336, 2);
    lines.forEach((ln, li) => {
      ctx.fillText(ln, 168, y + 162 + li * 38);
    });

    y += cardH + gap;
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(237, 227, 218, 0.65)';
  ctx.font = '400 22px "Jost", sans-serif';
  ctx.fillText('MIDNIGHT 2027 · Saved privately on your device', W / 2, H - 104);

  return triggerDownload(canvas, 'my-2027-promises.png');
}
