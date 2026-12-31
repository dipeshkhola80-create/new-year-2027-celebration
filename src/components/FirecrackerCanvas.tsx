import { useCallback, useEffect, useRef } from 'react';
import { playConfettiPop, playFireworkPop, vibrateCelebrate } from '../lib/sound';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  flicker: boolean;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  rotSpeed: number;
  wobble: number;
  alpha: number;
}

const PALETTES = [
  ['#FFF4D2', '#E6C27A', '#D9A043', '#FFFFFF'],
  ['#FFE0C2', '#F49D57', '#E6C27A', '#FFF6EA'],
  ['#FFD1DC', '#F4978E', '#E6C27A', '#FFFFFF'],
  ['#E8F1F2', '#F5E6C4', '#E6C27A', '#F9C784'],
];

const CONFETTI_COLORS = [
  '#E6C27A',
  '#F5E6C4',
  '#F472B6',
  '#FB7185',
  '#34D399',
  '#FBBF24',
  '#60A5FA',
  '#FFFFFF',
];

interface FirecrackerCanvasProps {
  active: boolean;
  salvoSignal: number;
  confettiSignal: number;
  soundEnabled: boolean;
  onBurstCountChange?: (count: number) => void;
}

export function FirecrackerCanvas({
  active,
  salvoSignal,
  confettiSignal,
  soundEnabled,
  onBurstCountChange,
}: FirecrackerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const confettiRef = useRef<ConfettiPiece[]>([]);
  const soundRef = useRef(soundEnabled);
  const burstCountRef = useRef(0);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const explode = useCallback(
    (x: number, y: number, intensity = 1) => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const count = Math.round(72 * intensity);
      const ringCount = Math.round(24 * intensity);

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
        const speed = (2.1 + Math.random() * 4.6) * (0.85 + intensity * 0.2);
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          size: 1.8 + Math.random() * 2.4,
          color: palette[Math.floor(Math.random() * palette.length)],
          flicker: Math.random() > 0.55,
        });
      }

      for (let i = 0; i < ringCount; i++) {
        const angle = (Math.PI * 2 * i) / ringCount;
        const speed = 1.6 + Math.random() * 0.8;
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.018 + Math.random() * 0.01,
          size: 1.6 + Math.random() * 1.4,
          color: '#FFF8E3',
          flicker: true,
        });
      }

      burstCountRef.current += 1;
      onBurstCountChange?.(burstCountRef.current);

      if (soundRef.current) {
        playFireworkPop(intensity);
      }
    },
    [onBurstCountChange]
  );

  const launchRocket = useCallback((xRatio?: number, targetYRatio?: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const x = w * (xRatio ?? 0.14 + Math.random() * 0.72);
    const targetY = h * (targetYRatio ?? 0.14 + Math.random() * 0.34);
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];

    rocketsRef.current.push({
      x,
      y: h + 10,
      vx: (Math.random() - 0.5) * 1.8,
      vy: -(9.5 + Math.random() * 3.8),
      targetY,
      color: palette[1],
      trail: [],
    });
  }, []);

  const fireConfettiCannons = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;

    // Launch twin party-popper cannons from bottom-left and bottom-right corners
    const perSide = 65;
    for (let side = 0; side < 2; side++) {
      const originX = side === 0 ? 16 : w - 16;
      const originY = h - 18;
      const baseAngle = side === 0 ? -Math.PI * 0.34 : -Math.PI * 0.66;

      for (let i = 0; i < perSide; i++) {
        const angle = baseAngle + (Math.random() - 0.5) * 0.78;
        const speed = 9 + Math.random() * 11;
        confettiRef.current.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          w: 6 + Math.random() * 7,
          h: 4 + Math.random() * 5,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.28,
          wobble: Math.random() * Math.PI * 2,
          alpha: 1,
        });
      }
    }

    vibrateCelebrate();
    if (soundRef.current) {
      playConfettiPop();
      window.setTimeout(() => playConfettiPop(), 120);
    }
  }, []);

  useEffect(() => {
    if (confettiSignal === 0) return;
    fireConfettiCannons();
  }, [confettiSignal, fireConfettiCannons]);

  useEffect(() => {
    if (salvoSignal === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;

    explode(w * 0.24, h * 0.26, 1.15);
    window.setTimeout(() => explode(w * 0.76, h * 0.24, 1.15), 140);
    window.setTimeout(() => explode(w * 0.5, h * 0.19, 1.35), 290);
    window.setTimeout(() => launchRocket(0.32, 0.22), 200);
    window.setTimeout(() => launchRocket(0.68, 0.26), 420);
    window.setTimeout(() => launchRocket(0.46, 0.18), 640);
    window.setTimeout(() => launchRocket(0.18, 0.3), 860);
    window.setTimeout(() => launchRocket(0.82, 0.28), 1020);
  }, [salvoSignal, explode, launchRocket]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastAuto = performance.now();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const stars = Array.from({ length: 65 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.85,
      r: 0.6 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
    }));

    const render = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;

      ctx.fillStyle = 'rgba(9, 10, 15, 0.24)';
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        const a = prefersReduced ? 0.45 : 0.2 + 0.45 * Math.sin(now * 0.001 + s.phase);
        ctx.fillStyle = `rgba(245, 242, 235, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (active && !prefersReduced && now - lastAuto > 1350) {
        lastAuto = now;
        launchRocket();
        if (Math.random() > 0.55) {
          window.setTimeout(() => launchRocket(), 260);
        }
      }

      // Rockets
      const nextRockets: Rocket[] = [];
      for (const r of rocketsRef.current) {
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.14;

        for (let i = 0; i < r.trail.length; i++) {
          const t = r.trail[i];
          ctx.fillStyle = `rgba(245, 224, 172, ${(i / r.trail.length) * 0.65})`;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = '#FFF6DF';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.8) {
          explode(r.x, r.y, 0.95 + Math.random() * 0.35);
        } else {
          nextRockets.push(r);
        }
      }
      rocketsRef.current = nextRockets;

      // Firecracker sparks
      const nextSparks: Spark[] = [];
      for (const p of sparksRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.982;
        p.vy = p.vy * 0.982 + 0.05;
        p.alpha -= p.decay;

        if (p.alpha > 0.02) {
          const twinkle = p.flicker && Math.random() > 0.8 ? 0.35 : 1;
          ctx.globalAlpha = Math.max(0, p.alpha * twinkle);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          nextSparks.push(p);
        }
      }
      ctx.globalAlpha = 1;
      sparksRef.current = nextSparks;

      // Party popper confetti ribbons
      const nextConfetti: ConfettiPiece[] = [];
      for (const c of confettiRef.current) {
        c.wobble += 0.1;
        c.x += c.vx + Math.sin(c.wobble) * 1.1;
        c.y += c.vy;
        c.vx *= 0.984;
        c.vy += 0.24;
        c.rotation += c.rotSpeed;
        if (c.y > h * 0.72) {
          c.alpha -= 0.015;
        }

        if (c.alpha > 0.04 && c.y < h + 40) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, c.alpha);
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rotation);
          ctx.scale(Math.cos(c.wobble * 1.2), 1);
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
          nextConfetti.push(c);
        }
      }
      ctx.globalAlpha = 1;
      confettiRef.current = nextConfetti;

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, explode, launchRocket]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    explode(e.clientX, e.clientY, 1.05);
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      className="fixed inset-0 w-full h-full z-10 touch-none cursor-crosshair"
      aria-label="Interactive firecracker and confetti sky. Tap anywhere to burst firecrackers."
    />
  );
}
