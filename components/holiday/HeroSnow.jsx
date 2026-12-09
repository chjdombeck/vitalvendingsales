'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { isHolidaySeason } from '@/lib/holiday';

// Finds the page's hero (first <section> in <main>) and, if it has a dark
// background, adds a snowfall canvas of six-sided snowflake crystals to it.
// Works on every page without editing each one. Skips light heroes, pauses
// when the hero is off-screen or the tab is hidden, and shows still flakes
// for visitors who prefer reduced motion.

function isDarkHero(el) {
  const cs = getComputedStyle(el);
  const navy = /rgb\(\s*(27,\s*42,\s*74|18,\s*30,\s*53|36,\s*53,\s*96)\s*\)/;
  if (navy.test(cs.backgroundImage)) return true;
  const m = cs.backgroundColor.match(/rgba?\(([^)]+)\)/);
  if (!m) return false;
  const [r, g, b, a = 1] = m[1].split(',').map(Number);
  if (a === 0) return false;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.35;
}

// ---------- Snowflake crystal designs (drawn once, reused as sprites) ----------

const SPRITE = 96; // px; drawn large then scaled down so edges stay crisp

// Draws one arm pointing "up" from the center; rotated 6 times per flake.
const ARMS = {
  // Classic: two pairs of angled branches plus a small tip fork.
  classic(ctx, R) {
    ctx.moveTo(0, 0); ctx.lineTo(0, -R);
    for (const [at, len] of [[0.38, 0.30], [0.66, 0.22]]) {
      const y = -R * at;
      ctx.moveTo(0, y); ctx.lineTo(-R * len, y - R * len);
      ctx.moveTo(0, y); ctx.lineTo(R * len, y - R * len);
    }
    ctx.moveTo(0, -R * 0.88); ctx.lineTo(-R * 0.08, -R * 0.96);
    ctx.moveTo(0, -R * 0.88); ctx.lineTo(R * 0.08, -R * 0.96);
  },
  // Fern: many short branches climbing the arm.
  fern(ctx, R) {
    ctx.moveTo(0, 0); ctx.lineTo(0, -R);
    for (let i = 0; i < 5; i++) {
      const at = 0.25 + i * 0.15, len = 0.22 - i * 0.03, y = -R * at;
      ctx.moveTo(0, y); ctx.lineTo(-R * len, y - R * len * 0.9);
      ctx.moveTo(0, y); ctx.lineTo(R * len, y - R * len * 0.9);
    }
  },
  // Star plate: arm with a diamond near the tip and a crossbar.
  plate(ctx, R) {
    ctx.moveTo(0, 0); ctx.lineTo(0, -R);
    ctx.moveTo(-R * 0.14, -R * 0.45); ctx.lineTo(R * 0.14, -R * 0.45);
    ctx.moveTo(0, -R * 0.62); ctx.lineTo(-R * 0.12, -R * 0.76); ctx.lineTo(0, -R * 0.9);
    ctx.lineTo(R * 0.12, -R * 0.76); ctx.closePath();
  },
};

function makeSprite(design, dpr) {
  const c = document.createElement('canvas');
  const px = Math.round(SPRITE * dpr);
  c.width = px; c.height = px;
  const ctx = c.getContext('2d');
  ctx.scale(px / SPRITE, px / SPRITE);
  ctx.translate(SPRITE / 2, SPRITE / 2);
  const R = SPRITE * 0.42;
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = SPRITE * 0.045;
  ctx.shadowColor = 'rgba(200,225,255,0.9)';
  ctx.shadowBlur = SPRITE * 0.06;
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI / 3) * i);
    ctx.beginPath();
    ARMS[design](ctx, R);
    ctx.stroke();
    ctx.restore();
  }
  // Small hexagon at the center.
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2, r = R * 0.12;
    i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.lineWidth = SPRITE * 0.035;
  ctx.stroke();
  return c;
}

export default function HeroSnow() {
  const pathname = usePathname();

  useEffect(() => {
    if (!isHolidaySeason()) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let cleanup = () => {};
    // Wait a frame so the new page's DOM is in place after client navigation.
    const start = requestAnimationFrame(() => {
      const hero = document.querySelector('main > section');
      if (!hero || !isDarkHero(hero)) return;

      const prevPosition = hero.style.position;
      if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';

      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.dataset.holidaySnow = '';
      Object.assign(canvas.style, {
        position: 'absolute', inset: '0', width: '100%', height: '100%',
        pointerEvents: 'none', zIndex: '1',
      });
      hero.appendChild(canvas);
      const ctx = canvas.getContext('2d');

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const sprites = Object.keys(ARMS).map((d) => makeSprite(d, dpr));

      let w = 0, h = 0, flakes = [], raf = 0, running = false, visible = true;

      // Most flakes are small and crisp; ~15% are big, soft "close" flakes.
      const makeFlake = (y) => {
        const near = Math.random() < 0.15;
        const size = near ? 24 + Math.random() * 10 : 11 + Math.random() * 9;
        return {
          x: Math.random() * w,
          y: y ?? Math.random() * h,
          size,
          sprite: sprites[Math.floor(Math.random() * sprites.length)],
          vy: (near ? 0.7 : 0.3) + Math.random() * 0.5,
          drift: Math.random() * Math.PI * 2,
          sway: 0.2 + Math.random() * 0.5,
          rot: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.012,
          o: near ? 0.35 + Math.random() * 0.2 : 0.55 + Math.random() * 0.4,
        };
      };

      const draw = () => {
        ctx.clearRect(0, 0, w, h);
        for (const f of flakes) {
          ctx.save();
          ctx.globalAlpha = f.o;
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(f.sprite, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        }
      };

      const resize = () => {
        const rect = hero.getBoundingClientRect();
        w = rect.width; h = rect.height;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const target = Math.min(55, Math.round((w * h) / 20000));
        while (flakes.length < target) flakes.push(makeFlake());
        flakes.length = target;
        if (still) draw();
      };

      let last = performance.now();
      const tick = (now) => {
        // 0.1875 of the original speed for fall, sway and spin; keeps the size-based speed mix.
        const dt = Math.min((now - last) / 16.67, 3) * 0.1875; last = now;
        for (const f of flakes) {
          f.drift += 0.01 * dt;
          f.y += f.vy * dt;
          f.x += Math.sin(f.drift) * f.sway * dt;
          f.rot += f.spin * dt;
          if (f.y - f.size > h) Object.assign(f, makeFlake(-f.size));
          if (f.x > w + f.size) f.x = -f.size; else if (f.x < -f.size) f.x = w + f.size;
        }
        draw();
        raf = requestAnimationFrame(tick);
      };
      const play = () => { if (still) return draw(); if (!running && visible && !document.hidden) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); } };
      const pause = () => { running = false; cancelAnimationFrame(raf); };

      resize();
      const ro = new ResizeObserver(resize); ro.observe(hero);
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause(); });
      io.observe(hero);
      const onVis = () => (document.hidden ? pause() : play());
      document.addEventListener('visibilitychange', onVis);
      play();

      cleanup = () => {
        pause(); ro.disconnect(); io.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        canvas.remove();
        hero.style.position = prevPosition;
      };
    });

    return () => { cancelAnimationFrame(start); cleanup(); };
  }, [pathname]);

  return null;
}
