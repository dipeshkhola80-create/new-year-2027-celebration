import { useCallback, useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { IMAGES, LANTERN_PROMPTS } from '../lib/greeting';
import { playFireworkPop } from '../lib/sound';

type SkyMode = 'fireworks' | 'finale' | 'lanterns';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
}

interface Lantern {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  swayOffset: number;
  label: string;
  alpha: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  twinkle: number;
}

const PALETTES = [
  ['#F5E6C4', '#E6C27A', '#D4A14A', '#FFFFFF'],
  ['#FDE2C4', '#F3B478', '#E6C27A', '#FFF6EA'],
  ['#F5F2EB', '#E6C27A', '#C8A96B', '#F8DDA4'],
  ['#F6D0CE', '#E6C27A', '#F5F2EB', '#E2A499'],
];

interface FireworksSkyProps {
  burstSignal: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function FireworksSky({ burstSignal, soundEnabled, onToggleSound }: FireworksSkyProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const lanternsRef = useRef<Lantern[]>([]);
  const starsRef = useRef<Star[]>([]);
  const modeRef = useRef<SkyMode>('fireworks');
  const soundRef = useRef<boolean>(soundEnabled);

  const [mode, setMode] = useState<SkyMode>('fireworks');
  const [wishText, setWishText] = useState('');
  const [releasedCount, setReleasedCount] = useState(0);
  const [burstCount, setBurstCount] = useState(0);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const spawnBurst = useCallback((x: number, y: number, count = 64) => {
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 1.4 + Math.random() * 4.4;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.012,
        size: 1.5 + Math.random() * 2.1,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
    setBurstCount((c) => c + 1);
    if (soundRef.current) {
      playFireworkPop();
    }
  }, []);

  const spawnLantern = useCallback((label: string, xRatio?: number) => {
    const canvas = canvasRef.current;
    const width = canvas ? canvas.clientWidth : 800;
    const height = canvas ? canvas.clientHeight : 440;
    const x = typeof xRatio === 'number' ? width * xRatio : width * (0.14 + Math.random() * 0.72);
    lanternsRef.current.push({
      x,
      y: height + 24,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.45 + Math.random() * 0.45),
      size: label ? 1.15 : 0.72 + Math.random() * 0.35,
      swayOffset: Math.random() * Math.PI * 2,
      label: label.trim().slice(0, 26),
      alpha: 0.96,
    });
    if (label.trim()) {
      setReleasedCount((c) => c + 1);
    }
  }, []);

  useEffect(() => {
    if (burstSignal === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    spawnBurst(w * 0.28, h * 0.36, 70);
    window.setTimeout(() => spawnBurst(w * 0.52, h * 0.26, 82), 180);
    window.setTimeout(() => spawnBurst(w * 0.74, h * 0.38, 70), 360);
  }, [burstSignal, spawnBurst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      starsRef.current = Array.from({ length: 75 }, () => ({
        x: Math.random() * rect.width,
        y: Math.random() * rect.height * 0.85,
        r: 0.6 + Math.random() * 1.4,
        twinkle: Math.random() * Math.PI * 2,
      }));
    };

    resize();
    window.addEventListener('resize', resize);

    // Seed gentle opening visuals
    spawnLantern('', 0.22);
    spawnLantern('', 0.76);
    spawnBurst(canvas.clientWidth * 0.5, canvas.clientHeight * 0.34, 58);

    let rafId = 0;
    let lastAuto = performance.now();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const render = (now: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;

      // Soft dark trail for cinematic firework glow
      ctx.fillStyle = 'rgba(9, 10, 15, 0.24)';
      ctx.fillRect(0, 0, w, h);

      // Draw gentle stars
      for (const s of starsRef.current) {
        const pulse = prefersReduced ? 0.65 : 0.35 + 0.5 * Math.sin(now * 0.0012 + s.twinkle);
        ctx.fillStyle = `rgba(245, 242, 235, ${pulse * 0.65})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Autonomous shows based on active mode
      if (!prefersReduced) {
        if (modeRef.current === 'finale' && now - lastAuto > 520) {
          lastAuto = now;
          spawnBurst(w * (0.16 + Math.random() * 0.68), h * (0.18 + Math.random() * 0.42), 62);
        } else if (modeRef.current === 'fireworks' && now - lastAuto > 2600) {
          lastAuto = now;
          spawnBurst(w * (0.2 + Math.random() * 0.6), h * (0.2 + Math.random() * 0.36), 54);
        } else if (modeRef.current === 'lanterns' && now - lastAuto > 1800) {
          lastAuto = now;
          if (lanternsRef.current.length < 18) {
            spawnLantern('');
          }
        }
      }

      // Update & draw sky lanterns
      const nextLanterns: Lantern[] = [];
      for (const l of lanternsRef.current) {
        l.x += l.vx + Math.sin(now * 0.001 + l.swayOffset) * 0.22;
        l.y += l.vy;
        if (l.y < h * 0.14) {
          l.alpha -= 0.008;
        }
        if (l.y > -70 && l.alpha > 0.02) {
          const rw = 16 * l.size;
          const rh = 22 * l.size;

          const halo = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, 34 * l.size);
          halo.addColorStop(0, `rgba(242, 196, 118, ${0.42 * l.alpha})`);
          halo.addColorStop(1, 'rgba(242, 196, 118, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(l.x, l.y, 34 * l.size, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(235, 174, 88, ${0.9 * l.alpha})`;
          ctx.beginPath();
          ctx.roundRect(l.x - rw / 2, l.y - rh / 2, rw, rh, 6 * l.size);
          ctx.fill();

          ctx.fillStyle = `rgba(255, 244, 214, ${0.95 * l.alpha})`;
          ctx.beginPath();
          ctx.arc(l.x, l.y + rh * 0.22, 3.2 * l.size, 0, Math.PI * 2);
          ctx.fill();

          if (l.label) {
            ctx.font = '500 12px "Plus Jakarta Sans", system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = `rgba(245, 242, 235, ${0.92 * l.alpha})`;
            ctx.fillText(l.label, l.x, l.y + rh / 2 + 16);
          }

          nextLanterns.push(l);
        }
      }
      lanternsRef.current = nextLanterns;

      // Update & draw firework particles
      const nextParticles: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.042;
        p.alpha -= p.decay;
        if (p.alpha > 0.02) {
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          nextParticles.push(p);
        }
      }
      ctx.globalAlpha = 1;
      particlesRef.current = nextParticles;

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [spawnBurst, spawnLantern]);

  const handleCanvasClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (mode === 'lanterns') {
      spawnLantern(wishText.trim() || '2027', x / Math.max(1, rect.width));
      if (wishText.trim()) setWishText('');
    } else {
      spawnBurst(x, y, 74);
    }
  };

  const handleReleaseWish = (e: React.FormEvent) => {
    e.preventDefault();
    const text = wishText.trim() || LANTERN_PROMPTS[releasedCount % LANTERN_PROMPTS.length];
    spawnLantern(text);
    setWishText('');
    setMode('lanterns');
  };

  return (
    <section id="fireworks" className="max-w-6xl mx-auto px-6 py-20 md:py-24 scroll-mt-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div className="space-y-2 max-w-xl">
          <p className="text-xs text-[#E6C27A] font-medium">01. Midnight Sky</p>
          <h2 className="text-3xl md:text-4xl font-display font-semibold tracking-tight text-balance">
            Light up the sky for 2027
          </h2>
          <p className="text-sm md:text-base text-[#9CA3AF] leading-relaxed">
            Tap anywhere inside the night sky to burst golden fireworks, or write a short wish and send a glowing paper lantern upward.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex items-center p-1 bg-[#12141E] border border-white/10 rounded-lg"
            role="tablist"
            aria-label="Sky celebration mode"
          >
            {(
              [
                { id: 'fireworks', label: 'Fireworks' },
                { id: 'finale', label: 'Grand Finale' },
                { id: 'lanterns', label: 'Sky Lanterns' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => setMode(tab.id)}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                  mode === tab.id
                    ? 'bg-[#E6C27A] text-[#090A0F]'
                    : 'text-[#9CA3AF] hover:text-[#F5F2EB]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#F5F2EB] bg-[#12141E] border border-white/10 rounded-lg hover:border-[#E6C27A]/50 transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-[#E6C27A]" /> : <VolumeX className="w-4 h-4 text-[#9CA3AF]" />}
            <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#090A0F]">
        <img
          src={IMAGES.skyLanterns}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
        />
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasClick}
          className="relative z-10 block w-full h-[380px] sm:h-[440px] md:h-[480px] cursor-crosshair touch-none"
          aria-label="Interactive midnight sky canvas. Tap or click anywhere to launch fireworks or sky lanterns."
        />

        <div className="relative z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 bg-[#0F111A]/95 border-t border-white/10">
          <div className="text-xs text-[#9CA3AF] flex items-center gap-2 tabular-nums">
            <Sparkles className="w-3.5 h-3.5 text-[#E6C27A] shrink-0" />
            <span>
              {burstCount} bursts <span aria-hidden="true">·</span> {releasedCount} lanterns released
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              const canvas = canvasRef.current;
              if (!canvas) return;
              spawnBurst(canvas.clientWidth * 0.3, canvas.clientHeight * 0.34, 68);
              window.setTimeout(
                () => spawnBurst(canvas.clientWidth * 0.65, canvas.clientHeight * 0.28, 76),
                140
              );
            }}
            className="text-xs font-medium text-[#E6C27A] hover:text-[#F2D8A0] transition-colors text-left sm:text-right whitespace-nowrap shrink-0"
          >
            Launch double burst
          </button>
        </div>
      </div>

      <form
        onSubmit={handleReleaseWish}
        className="mt-6 flex flex-col lg:flex-row lg:items-center gap-4 justify-between"
      >
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={wishText}
            onChange={(e) => setWishText(e.target.value)}
            maxLength={26}
            placeholder="Write a wish for a sky lantern (e.g. Good health)"
            aria-label="Wish text for sky lantern"
            className="flex-1 min-h-[46px] px-4 rounded-lg bg-[#12141E] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#9CA3AF]/70 focus:outline-none focus:border-[#E6C27A]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-lg bg-[#E6C27A] text-[#090A0F] text-sm font-semibold hover:bg-[#F2D8A0] transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Release Lantern</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
          <span className="mr-1">Quick wish:</span>
          {LANTERN_PROMPTS.slice(0, 4).map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                spawnLantern(prompt);
                setMode('lanterns');
              }}
              className="px-2.5 py-1.5 rounded-md border border-white/10 text-[#F5F2EB]/80 hover:border-[#E6C27A]/60 hover:text-[#F5F2EB] transition-colors whitespace-nowrap shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>
      </form>
    </section>
  );
}
