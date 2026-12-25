/**
 * MIDNIGHT 2027 — "Leave it in 2026" worry-burning spark effect.
 * Samples the user's plain text on an offscreen canvas and turns it into rising embers.
 * Nothing leaves the device or is saved.
 */

export function burnTextToSparks(canvas, text, reducedMotion = false) {
  return new Promise((resolve) => {
    if (!canvas || reducedMotion) {
      resolve();
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const width = Math.max(260, Math.round(rect.width));
    const height = Math.max(150, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Draw the worry text onto a temporary sampling canvas.
    const sample = document.createElement('canvas');
    sample.width = width;
    sample.height = height;
    const sctx = sample.getContext('2d');
    sctx.fillStyle = '#EDE3DA';
    const fontSize = width < 480 ? 18 : 22;
    sctx.font = `500 ${fontSize}px Onest, system-ui, sans-serif`;
    sctx.textBaseline = 'top';

    const maxLineW = width - 48;
    const words = text.trim().split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (sctx.measureText(test).width > maxLineW && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
      if (lines.length === 3) break;
    }
    if (current && lines.length < 4) lines.push(current);

    const startY = 30;
    lines.forEach((line, idx) => {
      sctx.fillText(line, 24, startY + idx * (fontSize * 1.45));
    });

    const img = sctx.getImageData(0, 0, width, height).data;
    const sparks = [];
    const step = width < 480 ? 4 : 3;

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const alpha = img[(y * width + x) * 4 + 3];
        if (alpha > 110 && Math.random() > 0.34) {
          sparks.push({
            x,
            y,
            originX: x,
            vx: (Math.random() - 0.5) * 34,
            vy: -(28 + Math.random() * 68),
            delay: (x / width) * 0.65 + Math.random() * 0.25,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.8,
            size: 1.4 + Math.random() * 1.8,
            color: Math.random() > 0.35 ? '#F2C879' : Math.random() > 0.4 ? '#C5794B' : '#EDE3DA',
          });
        }
      }
    }

    let startTs = 0;
    let lastTs = 0;
    let rafId = null;

    function frame(ts) {
      if (!startTs) {
        startTs = ts;
        lastTs = ts;
      }
      const elapsed = (ts - startTs) / 1000;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      ctx.clearRect(0, 0, width, height);

      // Draw remaining unburned text slice ahead of the ember sweep line.
      const sweepX = Math.min(width + 40, (elapsed / 0.95) * (width + 40));
      if (sweepX < width) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(sweepX, 0, width - sweepX, height);
        ctx.clip();
        ctx.drawImage(sample, 0, 0);
        ctx.restore();

        // Warm ember seam
        const grad = ctx.createLinearGradient(sweepX - 18, 0, sweepX + 12, 0);
        grad.addColorStop(0, 'rgba(197, 121, 75, 0)');
        grad.addColorStop(0.55, 'rgba(242, 200, 121, 0.55)');
        grad.addColorStop(1, 'rgba(197, 121, 75, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(sweepX - 18, 12, 30, Math.max(48, lines.length * fontSize * 1.7 + 20));
      }

      let alive = 0;
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        if (elapsed < s.delay) {
          alive++;
          continue;
        }
        s.life += dt;
        if (s.life >= s.maxLife) continue;
        alive++;
        s.x += s.vx * dt + Math.sin(s.life * 6 + s.originX) * 10 * dt;
        s.y += s.vy * dt;
        s.vy -= 12 * dt;
        const t = 1 - s.life / s.maxLife;
        ctx.globalAlpha = Math.max(0, t * t);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.4 + t * 0.7), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      if (alive > 0 && elapsed < 2.8) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
        cancelAnimationFrame(rafId);
        resolve();
      }
    }

    rafId = requestAnimationFrame(frame);
  });
}
