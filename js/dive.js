/**
 * MIDNIGHT 2027 — Native-scroll cinematic choreography.
 * Reuses Reference B's monotone cubic Hermite curve (A -> B -> C, no hold at B)
 * and rebuilds Reference A's hero exit as scroll-driven (NO preventDefault hijacking).
 */

import { clamp, seg, hermiteCurve } from './core.js';

const UB = 0.42;
const ARCH_SEAL = 0.42; // Open arch crown sits ~42% from top in the 16:9 SVG

export function createScrollChoreography(reducedMotion = false) {
  const header = document.getElementById('siteHeader');
  const skyEmber = document.getElementById('skyEmber');
  const skyDawn = document.getElementById('skyDawn');

  // Hero elements (Reference A scroll-driven exit)
  const gate = document.getElementById('gate');
  const gateSky = document.getElementById('gateSky');
  const gateWord = document.getElementById('gateWord');
  const gateLetters = gateWord ? [...gateWord.querySelectorAll('i')] : [];
  const skylineLeft = document.getElementById('skylineLeft');
  const skylineRight = document.getElementById('skylineRight');
  const gateTitleInner = document.getElementById('heroTitleText');
  const gateSubInner = document.getElementById('heroSubText');
  const gateActions = document.getElementById('gateActions');
  const countdownPanel = document.getElementById('countdownPanel');
  const gateGlyphs = document.getElementById('gateGlyphs');
  const vcard = document.getElementById('vcard');
  const gateUi = document.getElementById('gateUi');
  const gateWish = document.getElementById('gateWish');
  const gateCaps = document.getElementById('gateCaps');
  const gateCapMis = [...document.querySelectorAll('#gateCaps .mi')];

  // Dive elements (Reference B sticky arch zoom)
  const dive = document.getElementById('dive');
  const diveCard = document.getElementById('diveCard');
  const diveFrame = document.getElementById('diveFrame');
  const diveSky = document.getElementById('diveSky');
  const diveRoofFar = document.getElementById('diveRoofFar');
  const diveRoofNear = document.getElementById('diveRoofNear');
  const diveHalfL = diveRoofNear ? diveRoofNear.querySelector('.dive-half-l') : null;
  const diveHalfR = diveRoofNear ? diveRoofNear.querySelector('.dive-half-r') : null;
  const diveArch = document.getElementById('diveArch');
  const diveCave = document.getElementById('diveCave');
  const diveCaveIn = document.getElementById('diveCaveIn');
  const capA = document.getElementById('diveCapA');
  const capB = document.getElementById('diveCapB');
  const capC = document.getElementById('diveCapC');
  const progressFill = document.getElementById('diveProgressFill');
  const finale = document.getElementById('finale');

  let vh = diveCard ? diveCard.clientHeight : window.innerHeight;
  let fh = diveFrame ? diveFrame.offsetHeight : window.innerHeight;
  let activeCaption = 'A';
  let isHeroSettled = false;

  function setActiveCaption(next) {
    if (activeCaption === next) return;
    activeCaption = next;
    if (capA) capA.classList.toggle('is-active', next === 'A');
    if (capB) capB.classList.toggle('is-active', next === 'B');
    if (capC) capC.classList.toggle('is-active', next === 'C');
  }

  function renderHeroScroll(scrollY) {
    if (!gate || !isHeroSettled) return;
    const max = Math.max(1, gate.offsetHeight - window.innerHeight);
    const p = clamp(scrollY / max, 0, 1);
    const easeIn = (t) => t * t * t;
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    // Gentle zoom on sky backdrop as hero opens into the wish stage
    if (gateSky) {
      const s = 1 + easeOut(seg(p, 0, 0.55)) * 0.12;
      gateSky.style.transform = `scale(${s.toFixed(4)})`;
    }

    // Giant "2027" letters stagger-drop & fade completely before wish stage rises
    const dropBox = gateWord && gateWord.parentElement
      ? gateWord.parentElement.clientHeight - gateWord.offsetTop + 24
      : 340;
    gateLetters.forEach((el, idx) => {
      const lp = seg(p, idx * 0.02, 0.25 + idx * 0.022);
      const yPx = easeIn(lp) * dropBox;
      el.style.transform = `translate3d(0, ${yPx.toFixed(1)}px, 0)`;
      el.style.opacity = (1 - easeOut(lp)).toFixed(3);
    });

    // Split skyline halves part wide outward and fade clear by p = 0.34
    const skyFade = 1 - easeIn(seg(p, 0.16, 0.34));
    if (skylineLeft) {
      const pl = easeIn(seg(p, 0.01, 0.34));
      skylineLeft.style.transform = `translate3d(${(-pl * 54).toFixed(2)}%, 0, 0)`;
      skylineLeft.style.opacity = skyFade.toFixed(3);
    }
    if (skylineRight) {
      const pr = easeIn(seg(p, 0.04, 0.36));
      skylineRight.style.transform = `translate3d(${(pr * 54).toFixed(2)}%, 0, 0)`;
      skylineRight.style.opacity = skyFade.toFixed(3);
    }

    // Masked title exits upward, body exits downward, bottom 01-04 caps tuck & vanish cleanly
    if (gateTitleInner) {
      const tp = easeIn(seg(p, 0, 0.24));
      gateTitleInner.style.transform = `translate3d(0, ${(-tp * 108).toFixed(2)}%, 0)`;
    }
    if (gateSubInner) {
      const sp = easeIn(seg(p, 0.02, 0.26));
      gateSubInner.style.transform = `translate3d(0, ${(sp * 108).toFixed(2)}%, 0)`;
    }
    gateCapMis.forEach((m, i) => {
      const cp = easeIn(seg(p, i * 0.015, 0.22 + i * 0.015));
      m.style.transform = `translate3d(0, ${(cp * 115).toFixed(2)}%, 0)`;
    });
    if (gateCaps) {
      const capsOpacity = 1 - seg(p, 0.1, 0.24);
      gateCaps.style.opacity = capsOpacity.toFixed(3);
      gateCaps.style.visibility = capsOpacity <= 0.01 ? 'hidden' : 'visible';
    }

    if (gateGlyphs) {
      const gp = seg(p, 0, 0.22);
      gateGlyphs.style.opacity = (1 - gp).toFixed(3);
      gateGlyphs.style.transform = `translate3d(${(-gp * 14).toFixed(1)}px, 0, 0)`;
    }
    if (vcard) {
      vcard.style.opacity = (1 - seg(p, 0.06, 0.24)).toFixed(3);
    }
    if (gateActions) {
      gateActions.style.opacity = (1 - seg(p, 0, 0.22)).toFixed(3);
      gateActions.style.transform = `translate3d(0, ${(-seg(p, 0, 0.24) * 26).toFixed(2)}px, 0)`;
    }
    if (countdownPanel) {
      countdownPanel.style.opacity = (1 - seg(p, 0.02, 0.26)).toFixed(3);
      countdownPanel.style.transform = `translate3d(0, ${(-seg(p, 0.02, 0.28) * 34).toFixed(2)}px, 0)`;
    }
    if (gateUi) {
      gateUi.style.pointerEvents = p > 0.22 ? 'none' : 'auto';
    }

    // Loopstack-inspired Happy New Year 2027 reveal fills the opened gate smoothly
    if (gateWish) {
      const wp = easeOut(seg(p, 0.36, 0.58));
      gateWish.style.opacity = wp.toFixed(3);
      gateWish.style.transform = `translate3d(0, ${((1 - wp) * 20).toFixed(1)}px, 0)`;
      gateWish.classList.toggle('is-wish-active', p >= 0.37);
      gateWish.classList.toggle('is-interactive', p >= 0.45);
    }
  }

  function renderDive(scrollY) {
    if (!dive || !diveFrame) return;
    const max = Math.max(1, dive.offsetHeight - window.innerHeight);
    const p = clamp((scrollY - dive.offsetTop) / max, 0, 1);
    const u = seg(p, 0.02, 0.98);
    const tC = seg(u, UB, 1);

    if (progressFill) {
      progressFill.style.transform = `scaleX(${p.toFixed(4)})`;
    }

    // Center frame vertical pan when 16:9 frame is taller than viewport
    const spare = Math.min(0, vh - fh);
    const frameY = spare * 0.52 * hermiteCurve(0, 1, 1, UB, u);
    diveFrame.style.transform = `translate3d(-50%, ${frameY.toFixed(2)}px, 0)`;

    // A -> B -> C sky & rooftop parallax
    if (diveSky) {
      const y = hermiteCurve(0, 0, -0.1, UB, u);
      diveSky.style.transform = `translate3d(0, ${(y * 100).toFixed(3)}%, 0)`;
    }
    if (diveRoofFar) {
      const y = hermiteCurve(0, -0.16, -0.62, UB, u);
      diveRoofFar.style.transform = `translate3d(0, ${(y * 100).toFixed(3)}%, 0)`;
    }
    if (diveRoofNear) {
      const y = hermiteCurve(0, -0.26, -0.95, UB, u);
      diveRoofNear.style.transform = `translate3d(0, ${(y * 100).toFixed(3)}%, 0)`;
      const spread = hermiteCurve(0, 0.06, 0.22, UB, u) * 100;
      if (diveHalfL) diveHalfL.style.transform = `translate3d(${(-spread).toFixed(2)}%, 0, 0)`;
      if (diveHalfR) diveHalfR.style.transform = `translate3d(${spread.toFixed(2)}%, 0, 0)`;
    }

    // Scene B arch rises from below, then zooms 1 -> 1.75x from bottom-center
    const ay = hermiteCurve(1, 0.14, -0.08, UB, u);
    const as = hermiteCurve(1, 1, 1.78, UB, u);
    if (diveArch) {
      diveArch.style.transform = `translate3d(0, ${(ay * 100).toFixed(3)}%, 0) scale(${as.toFixed(4)})`;
      diveArch.style.opacity = (1 - seg(tC, 0.72, 1)).toFixed(3);
    }

    // Scene C river of lanterns revealed cleanly through the zooming arch
    if (diveCaveIn && diveCave) {
      const cy = hermiteCurve(0.22, 0.18, 0, UB, u);
      const cs = hermiteCurve(0.84, 0.88, 1.04, UB, u);
      diveCaveIn.style.transform = `translate3d(0, ${(cy * 100).toFixed(3)}%, 0) scale(${cs.toFixed(4)})`;

      const seal = (1 + (ARCH_SEAL - 1) * as + ay) * 100;
      const feather = 10 * as;
      if (tC > 0.65) {
        diveCave.style.visibility = 'visible';
        diveCave.style.webkitMaskImage = 'none';
        diveCave.style.maskImage = 'none';
      } else if (seal - feather >= 100) {
        diveCave.style.visibility = 'hidden';
      } else {
        diveCave.style.visibility = 'visible';
        const m = `linear-gradient(to bottom, transparent ${Math.max(0, seal - feather).toFixed(2)}%, #000 ${clamp(seal, 0, 100).toFixed(2)}%)`;
        diveCave.style.webkitMaskImage = m;
        diveCave.style.maskImage = m;
      }
    }

    if (p < 0.34) setActiveCaption('A');
    else if (p < 0.68) setActiveCaption('B');
    else setActiveCaption('C');
  }

  function renderAtmosphere(scrollY) {
    const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const totalP = clamp(scrollY / docMax, 0, 1);

    // Subtle ember warmth through middle chapters (stays dark & high-contrast through Promises)
    const emberOpacity = seg(totalP, 0.28, 0.52) * (1 - seg(totalP, 0.84, 0.98));
    if (skyEmber) skyEmber.style.opacity = emberOpacity.toFixed(3);

    // Smooth transition into dawn lilac only as the Finale chapter enters viewport
    let dawnP = 0;
    if (finale) {
      const rect = finale.getBoundingClientRect();
      dawnP = seg(window.innerHeight - rect.top, window.innerHeight * 0.08, window.innerHeight * 0.88);
    }
    if (skyDawn) skyDawn.style.opacity = dawnP.toFixed(3);
    if (header) header.classList.toggle('is-dawn', dawnP > 0.55);
  }

  function measure() {
    vh = diveCard ? diveCard.clientHeight : window.innerHeight;
    fh = diveFrame ? diveFrame.offsetHeight : window.innerHeight;
  }

  function render(scrollY) {
    renderAtmosphere(scrollY);
    if (reducedMotion) return;
    renderHeroScroll(scrollY);
    renderDive(scrollY);
  }

  return {
    markHeroSettled() {
      isHeroSettled = true;
    },
    measure,
    render,
  };
}
