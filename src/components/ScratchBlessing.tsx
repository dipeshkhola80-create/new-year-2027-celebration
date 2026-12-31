import { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, RefreshCw } from 'lucide-react';
import { IMAGES, SCRATCH_BLESSINGS } from '../lib/greeting';
import { playSoftChime } from '../lib/sound';

interface ScratchBlessingProps {
  customBlessing?: string;
  senderName?: string;
  soundEnabled: boolean;
}

export function ScratchBlessing({ customBlessing, senderName, soundEnabled }: ScratchBlessingProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const checkCounterRef = useRef(0);

  const [cardIndex, setCardIndex] = useState(0);
  const [percent, setPercent] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const showCustomFirst = Boolean(customBlessing?.trim()) && cardIndex === 0;
  const activeBlessing = showCustomFirst
    ? {
        title: senderName ? `A Secret Note from ${senderName}` : 'Your Personal 2027 Blessing',
        line: customBlessing!.trim(),
      }
    : SCRATCH_BLESSINGS[(customBlessing?.trim() ? cardIndex - 1 : cardIndex) % SCRATCH_BLESSINGS.length];

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#C69D4F');
    grad.addColorStop(0.35, '#ECD094');
    grad.addColorStop(0.68, '#B88D3E');
    grad.addColorStop(1, '#E6C27A');

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle brushed foil lines
    ctx.strokeStyle = 'rgba(255, 250, 232, 0.22)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + (Math.random() - 0.5) * 3);
      ctx.stroke();
    }

    // Subtle inner hairline frame
    ctx.strokeStyle = 'rgba(9, 10, 15, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    ctx.fillStyle = 'rgba(9, 10, 15, 0.78)';
    ctx.textAlign = 'center';
    ctx.font = '600 22px "Fraunces", Georgia, serif';
    ctx.fillText('Scratch to reveal your 2027 blessing', w / 2, h / 2 - 4);

    ctx.font = '500 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(9, 10, 15, 0.62)';
    ctx.fillText('Rub with your finger or mouse', w / 2, h / 2 + 24);
  }, []);

  useEffect(() => {
    setPercent(0);
    setRevealed(false);
    paintFoil();
  }, [cardIndex, customBlessing, paintFoil]);

  useEffect(() => {
    const onResize = () => {
      if (!revealed) paintFoil();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [revealed, paintFoil]);

  const measureCleared = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let transparent = 0;
    const step = 16 * 4;
    let total = 0;

    for (let i = 3; i < data.length; i += step) {
      total += 1;
      if (data[i] < 120) transparent += 1;
    }

    const ratio = total > 0 ? Math.min(100, Math.round((transparent / total) * 100)) : 0;
    setPercent(ratio);

    if (ratio >= 50 && !revealed) {
      setRevealed(true);
      if (soundEnabled) playSoftChime();
    }
  }, [revealed, soundEnabled]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();

    checkCounterRef.current += 1;
    if (checkCounterRef.current % 4 === 0) {
      measureCleared();
    }
  };

  const handleRevealAll = () => {
    setRevealed(true);
    setPercent(100);
    if (soundEnabled) playSoftChime();
  };

  const handleNextCard = () => {
    setCardIndex((prev) => prev + 1);
  };

  return (
    <section id="blessing" className="max-w-6xl mx-auto px-6 py-20 md:py-24 scroll-mt-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <p className="text-xs text-[#E6C27A] font-medium">02. Hidden Keepsake</p>
            <h2 className="text-3xl md:text-4xl font-display font-semibold tracking-tight text-balance">
              Scratch off the gold foil for your 2027 blessing
            </h2>
            <p className="text-sm md:text-base text-[#9CA3AF] leading-relaxed">
              {customBlessing?.trim()
                ? 'A personal blessing was sealed inside this card just for you. Scratch across the gold layer to read it.'
                : 'Every card holds a warm wish for the year ahead. Rub away the foil, then draw another card whenever you like.'}
            </p>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-[4/3] bg-[#12141E]">
            <img
              src={IMAGES.familyToast}
              alt="Crystal champagne coupes and warm sparklers on a dark linen table"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090A0F]/80 via-[#090A0F]/20 to-transparent" />
            <p className="absolute bottom-4 left-5 right-5 text-sm text-[#F5F2EB]/90">
              Here is to good health, unhurried dinners, and calmer days in 2027.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center gap-5">
          <div className="relative rounded-2xl overflow-hidden border border-[#E6C27A]/30 bg-[#12141E] min-h-[300px] sm:min-h-[340px] flex items-center justify-center p-8 sm:p-12">
            {/* Hidden blessing underneath the scratch foil */}
            <div className="text-center max-w-md space-y-4 select-none">
              <p className="text-xs text-[#E6C27A] font-medium">
                {showCustomFirst ? 'Personal seal broken' : 'Fortune for 2027'}
              </p>
              <h3 className="text-2xl sm:text-3xl font-display font-semibold text-[#F5F2EB]">
                {activeBlessing.title}
              </h3>
              <p className="text-base sm:text-lg text-[#F5F2EB]/85 leading-relaxed">
                “{activeBlessing.line}”
              </p>
            </div>

            {/* Interactive gold foil scratch layer */}
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                scratchingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!scratchingRef.current) return;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                scratchingRef.current = false;
                measureCleared();
              }}
              onPointerCancel={() => {
                scratchingRef.current = false;
              }}
              className={`absolute inset-0 w-full h-full touch-none cursor-grab active:cursor-grabbing transition-opacity duration-500 ${
                revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
              aria-label="Scratch off gold foil layer to reveal your 2027 blessing"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#9CA3AF] tabular-nums">
              {revealed ? 'Blessing revealed' : `${percent}% scratched`}
            </p>

            <div className="flex items-center gap-3">
              {!revealed && (
                <button
                  type="button"
                  onClick={handleRevealAll}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 bg-[#12141E] text-xs font-medium text-[#F5F2EB] hover:border-[#E6C27A]/50 transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <Eye className="w-4 h-4 text-[#E6C27A]" />
                  <span>Reveal All</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleNextCard}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E6C27A] text-[#090A0F] text-xs font-semibold hover:bg-[#F2D8A0] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Next Blessing</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
