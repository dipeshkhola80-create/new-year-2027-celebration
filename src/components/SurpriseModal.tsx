import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Eye, RefreshCw, Send, X } from 'lucide-react';
import {
  buildShareUrl,
  buildWhatsAppHref,
  DEFAULT_MESSAGE,
  downloadKeepsakeCard,
  MESSAGE_TEMPLATES,
  SCRATCH_BLESSINGS,
} from '../lib/greeting';
import { playSoftChime } from '../lib/sound';

export interface ShareDraft {
  to: string;
  from: string;
  msg: string;
  blessing: string;
}

interface ScratchModalProps {
  open: boolean;
  customBlessing?: string;
  senderName?: string;
  soundEnabled: boolean;
  onClose: () => void;
  onCelebrate: () => void;
}

export function ScratchModal({
  open,
  customBlessing,
  senderName,
  soundEnabled,
  onClose,
  onCelebrate,
}: ScratchModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const checksRef = useRef(0);

  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const showCustom = Boolean(customBlessing?.trim()) && cardIndex === 0;
  const activeBlessing = showCustom
    ? {
        title: senderName ? `Secret note from ${senderName}` : 'Your 2027 Blessing',
        line: customBlessing!.trim(),
      }
    : SCRATCH_BLESSINGS[(customBlessing?.trim() ? cardIndex - 1 : cardIndex) % SCRATCH_BLESSINGS.length];

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, '#C69D4F');
    grad.addColorStop(0.5, '#EDD296');
    grad.addColorStop(1, '#B88D3E');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.strokeStyle = 'rgba(9, 10, 15, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(12, 12, rect.width - 24, rect.height - 24);

    ctx.fillStyle = 'rgba(9, 10, 15, 0.8)';
    ctx.textAlign = 'center';
    ctx.font = '600 18px "Fraunces", Georgia, serif';
    ctx.fillText('Scratch here for your blessing', rect.width / 2, rect.height / 2 - 4);
    ctx.font = '500 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(9, 10, 15, 0.62)';
    ctx.fillText('Swipe with finger or mouse', rect.width / 2, rect.height / 2 + 18);
  }, []);

  useEffect(() => {
    if (!open) return;
    setRevealed(false);
    const id = window.requestAnimationFrame(paintFoil);
    return () => window.cancelAnimationFrame(id);
  }, [open, cardIndex, customBlessing, paintFoil]);

  if (!open) return null;

  const measureCleared = () => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let cleared = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 64) {
      total += 1;
      if (data[i] < 120) cleared += 1;
    }
    if (total > 0 && cleared / total >= 0.42) {
      setRevealed(true);
      onCelebrate();
      if (soundEnabled) playSoftChime();
    }
  };

  const scratchAt = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x - rect.left, y - rect.top, 26, 0, Math.PI * 2);
    ctx.fill();
    checksRef.current += 1;
    if (checksRef.current % 4 === 0) measureCleared();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090A0F]/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#E6C27A]/35 bg-[#12141E] p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-[#F5F2EB]">2027 Surprise Blessing</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close surprise"
            className="p-2 rounded-lg text-[#9CA3AF] hover:text-[#F5F2EB] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative rounded-xl overflow-hidden border border-[#E6C27A]/25 bg-[#090A0F] min-h-[200px] flex items-center justify-center p-6 text-center">
          <div className="space-y-2.5 select-none">
            <p className="text-xs font-medium text-[#E6C27A]">{activeBlessing.title}</p>
            <p className="font-display text-lg text-[#F5F2EB] leading-relaxed">
              “{activeBlessing.line}”
            </p>
          </div>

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
            className={`absolute inset-0 w-full h-full touch-none cursor-grab active:cursor-grabbing transition-opacity duration-500 ${
              revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          {!revealed ? (
            <button
              type="button"
              onClick={() => {
                setRevealed(true);
                onCelebrate();
                if (soundEnabled) playSoftChime();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E6C27A] hover:text-[#F2D8A0] min-h-[40px]"
            >
              <Eye className="w-4 h-4" />
              <span>Reveal All</span>
            </button>
          ) : (
            <span className="text-xs text-[#E6C27A]">Happy 2027</span>
          )}

          <button
            type="button"
            onClick={() => setCardIndex((prev) => prev + 1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E6C27A] text-[#090A0F] text-xs font-semibold hover:bg-[#F2D8A0] transition-colors min-h-[40px]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Another Blessing</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface ShareModalProps {
  open: boolean;
  draft: ShareDraft;
  onChangeDraft: (next: ShareDraft) => void;
  onPreview: () => void;
  onClose: () => void;
}

export function ShareModal({ open, draft, onChangeDraft, onPreview, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const shareUrl = buildShareUrl(draft);
  const whatsappHref = buildWhatsAppHref(draft);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const t = document.createElement('textarea');
      t.value = shareUrl;
      t.style.position = 'fixed';
      t.style.opacity = '0';
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      document.body.removeChild(t);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090A0F]/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#E6C27A]/35 bg-[#12141E] p-6 space-y-4 shadow-2xl max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold text-[#F5F2EB]">Send on WhatsApp</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="p-2 rounded-lg text-[#9CA3AF] hover:text-[#F5F2EB] transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {MESSAGE_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() =>
                onChangeDraft({ ...draft, msg: tpl.message, blessing: tpl.blessing })
              }
              className="px-2.5 py-1.5 rounded-md border border-white/10 bg-[#090A0F] text-xs text-[#F5F2EB]/85 hover:border-[#E6C27A]/60 transition-colors"
            >
              {tpl.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            maxLength={60}
            value={draft.to}
            onChange={(e) => onChangeDraft({ ...draft, to: e.target.value })}
            placeholder="To (e.g. Mom & Dad)"
            aria-label="Recipient name"
            className="w-full min-h-[44px] px-3 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#E6C27A]"
          />
          <input
            type="text"
            maxLength={60}
            value={draft.from}
            onChange={(e) => onChangeDraft({ ...draft, from: e.target.value })}
            placeholder="From (your name)"
            aria-label="Your name"
            className="w-full min-h-[44px] px-3 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#E6C27A]"
          />
        </div>

        <textarea
          rows={3}
          maxLength={280}
          value={draft.msg}
          onChange={(e) => onChangeDraft({ ...draft, msg: e.target.value })}
          placeholder={DEFAULT_MESSAGE}
          aria-label="Personal New Year message"
          className="w-full px-3 py-2.5 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#E6C27A] resize-none"
        />

        <input
          type="text"
          maxLength={160}
          value={draft.blessing}
          onChange={(e) => onChangeDraft({ ...draft, blessing: e.target.value })}
          placeholder="Hidden scratch-card blessing (optional)"
          aria-label="Hidden scratch-card blessing"
          className="w-full min-h-[44px] px-3 rounded-lg bg-[#090A0F] border border-white/10 text-sm text-[#F5F2EB] placeholder:text-[#9CA3AF]/60 focus:outline-none focus:border-[#E6C27A]"
        />

        <div className="flex flex-col gap-2.5 pt-1">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-lg bg-[#E6C27A] text-[#090A0F] text-sm font-semibold hover:bg-[#F2D8A0] transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Send on WhatsApp</span>
          </a>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg border border-white/15 bg-[#090A0F] text-xs font-medium text-[#F5F2EB] hover:border-[#E6C27A]/60 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#E6C27A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>

            <button
              type="button"
              onClick={() => downloadKeepsakeCard(draft)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg border border-white/15 bg-[#090A0F] text-xs font-medium text-[#F5F2EB] hover:border-[#E6C27A]/60 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save PNG</span>
            </button>

            <button
              type="button"
              onClick={onPreview}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg border border-white/15 bg-[#090A0F] text-xs font-medium text-[#F5F2EB] hover:border-[#E6C27A]/60 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
