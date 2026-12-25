/**
 * MIDNIGHT 2027 — Canvas fireworks engine.
 * - Pauses automatically when tab is hidden
 * - Respects prefers-reduced-motion
 * - Sound is OFF by default and only enabled by explicit user toggle
 */

const PALETTE = [
  ['#F2C879', '#FFF1C7', '#C5794B'],
  ['#EDE3DA', '#F2C879', '#C3C3CD'],
  ['#C5794B', '#F2C879', '#E9A777'],
];

export function createFireworksEngine(canvas, reducedMotion = false) {
  if (!canvas || reducedMotion) {
    return {
      launchAt: () => {},
      launchBurstCluster: () => {},
      setAmbient: () => {},
      setSoundEnabled: () => {},
      isSoundEnabled: () => false,
      destroy: () => {},
    };
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let ambientOn = false;
  let ambientTimer = 0;
  let lastTs = 0;
  let hidden = document.hidden;
  let soundEnabled = false;
  let audioCtx = null;

  const rockets = [];
  const particles = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function playBurstSound(intensity = 0.7) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        audioCtx = new AudioCtor();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const bufferSize = Math.floor(audioCtx.sampleRate * 0.32);
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
      }
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, now);
      filter.frequency.exponentialRampToValueAtTime(140, now + 0.3);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.11 * intensity, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      noise.start(now);
    } catch {
      // Ignore audio errors on restricted devices.
    }
  }

  function explode(x, y, scale = 1) {
    const colors = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    const count = Math.round((width < 520 ? 34 : 52) * scale);
    const maxSpeed = (width < 520 ? 155 : 225) * scale;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
      const speed = maxSpeed * (0.35 + Math.random() * 0.65);
      particles.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.85,
        size: 1.5 + Math.random() * 2.1,
        color: colors[i % colors.length],
        drag: 0.955 + Math.random() * 0.02,
        gravity: 48 + Math.random() * 34,
        twinkle: Math.random() > 0.62,
      });
    }

    // Warm inner halo puff
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 24 + Math.random() * 38;
      particles.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        alpha: 0.9,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
        size: 2.6 + Math.random() * 1.4,
        color: '#FFF4D4',
        drag: 0.92,
        gravity: 16,
        twinkle: false,
      });
    }

    playBurstSound(scale);
  }

  function launchAt(x, y, instant = false) {
    ensureLoop();
    const tx = Math.max(30, Math.min(width - 30, x));
    const ty = Math.max(50, Math.min(height * 0.72, y));
    if (instant) {
      explode(tx, ty, 0.95 + Math.random() * 0.35);
      return;
    }
    rockets.push({
      x: tx + (Math.random() - 0.5) * 90,
      y: height + 10,
      tx,
      ty,
      vx: 0,
      vy: 0,
      t: 0,
      dur: 0.48 + Math.random() * 0.26,
      sx: tx + (Math.random() - 0.5) * 90,
      sy: height + 10,
    });
  }

  function launchBurstCluster(count = 4) {
    ensureLoop();
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const x = width * (0.18 + Math.random() * 0.64);
        const y = height * (0.14 + Math.random() * 0.34);
        launchAt(x, y, i === 0);
      }, i * 190);
    }
  }

  function tick(ts) {
    if (hidden) {
      rafId = null;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    ctx.clearRect(0, 0, width, height);

    if (ambientOn) {
      ambientTimer += dt;
      if (ambientTimer > 1.45) {
        ambientTimer = 0;
        const x = width * (0.15 + Math.random() * 0.7);
        const y = height * (0.14 + Math.random() * 0.32);
        launchAt(x, y, false);
      }
    }

    // Update & draw ascending rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += dt;
      const p = Math.min(1, r.t / r.dur);
      const ease = 1 - Math.pow(1 - p, 2.4);
      const nx = r.sx + (r.tx - r.sx) * ease;
      const ny = r.sy + (r.ty - r.sy) * ease;

      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(nx, ny);
      ctx.strokeStyle = 'rgba(242, 200, 121, 0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(nx, ny, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF2C9';
      ctx.fill();

      r.x = nx;
      r.y = ny;

      if (p >= 1) {
        explode(r.tx, r.ty, 0.85 + Math.random() * 0.35);
        rockets.splice(i, 1);
      }
    }

    // Update & draw burst sparks
    ctx.globalCompositeOperation = 'lighter';
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      pt.px = pt.x;
      pt.py = pt.y;
      const dragPow = Math.pow(pt.drag, dt * 60);
      pt.vx *= dragPow;
      pt.vy = pt.vy * dragPow + pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;

      const fade = 1 - pt.life / pt.maxLife;
      const flicker = pt.twinkle ? 0.55 + Math.sin(pt.life * 38) * 0.45 : 1;
      pt.alpha = Math.max(0, fade * fade * flicker);

      ctx.globalAlpha = pt.alpha;
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = pt.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pt.px, pt.py);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();

      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    if (ambientOn || rockets.length > 0 || particles.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      lastTs = 0;
    }
  }

  function ensureLoop() {
    if (!rafId && !hidden) {
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function handleVisibility() {
    hidden = document.hidden;
    if (hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
      lastTs = 0;
    } else if (!hidden && (ambientOn || rockets.length > 0 || particles.length > 0)) {
      ensureLoop();
    }
  }

  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', handleVisibility);

  return {
    launchAt,
    launchBurstCluster,
    setAmbient(value) {
      ambientOn = Boolean(value);
      if (ambientOn) ensureLoop();
    },
    setSoundEnabled(value) {
      soundEnabled = Boolean(value);
    },
    isSoundEnabled() {
      return soundEnabled;
    },
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    },
  };
}
